export interface Point {
  x: number;
  y: number;
}

/** Made-up points around one smooth curve, with some noise. The model learns only from these. */
export const TRAINING_POINTS: Point[] = [
  { x: -0.95, y: 5.3 },
  { x: -0.74, y: 3.3 },
  { x: -0.53, y: 0.6 },
  { x: -0.32, y: 1.2 },
  { x: -0.11, y: 3.4 },
  { x: 0.11, y: 6.5 },
  { x: 0.32, y: 9.1 },
  { x: 0.53, y: 6.6 },
  { x: 0.74, y: 6.0 },
  { x: 0.95, y: 3.7 },
];

/** Points from the same curve that the model never sees while training. */
export const TEST_POINTS: Point[] = [
  { x: -0.84, y: 4.7 },
  { x: -0.64, y: 2.5 },
  { x: -0.43, y: 1.8 },
  { x: -0.22, y: 3.3 },
  { x: 0, y: 3.8 },
  { x: 0.22, y: 8.3 },
  { x: 0.43, y: 7.9 },
  { x: 0.64, y: 8.0 },
  { x: 0.84, y: 5.4 },
];

const dotProduct = (a: number[], b: number[]) =>
  a.reduce((sum, value, index) => sum + value * b[index]!, 0);

/**
 * Finds the coefficients that make Σ (target − Σ coefficient × column)² smallest.
 * It uses a QR split of the columns, which stays accurate for high degrees.
 */
function solveLeastSquares(columns: number[][], target: number[]): number[] {
  const unitColumns: number[][] = [];
  const upper: number[][] = [];
  for (const column of columns) {
    let rest = [...column];
    const factors: number[] = [];
    for (const unit of unitColumns) {
      const amount = dotProduct(unit, rest);
      factors.push(amount);
      rest = rest.map((value, i) => value - amount * unit[i]!);
    }
    const length = Math.sqrt(dotProduct(rest, rest));
    factors.push(length);
    upper.push(factors);
    unitColumns.push(rest.map((value) => value / length));
  }

  const coefficients = Array<number>(columns.length).fill(0);
  for (let row = columns.length - 1; row >= 0; row -= 1) {
    let value = dotProduct(unitColumns[row]!, target);
    for (let next = row + 1; next < columns.length; next += 1) {
      value -= upper[next]![row]! * coefficients[next]!;
    }
    coefficients[row] = value / upper[row]![row]!;
  }
  return coefficients;
}

const powerColumns = (points: Point[], degree: number) =>
  Array.from({ length: degree + 1 }, (_, power) => points.map(({ x }) => x ** power));

/** Least squares fit of β₀ + β₁x + … + βₙxⁿ. Returns the coefficients, lowest power first. */
export function fitPolynomial(points: Point[], degree: number): number[] {
  if (degree >= points.length) throw new Error('The degree must be smaller than the point count.');
  return solveLeastSquares(
    powerColumns(points, degree),
    points.map(({ y }) => y),
  );
}

/**
 * Ridge fit: makes MSE + λ Σ β² smallest, without a penalty on β₀.
 * Each penalty is added as one extra row that pulls its coefficient towards 0.
 */
export function fitRidgePolynomial(points: Point[], degree: number, penalty: number): number[] {
  if (penalty === 0) return fitPolynomial(points, degree);
  const pull = Math.sqrt(points.length * penalty);
  const columns = powerColumns(points, degree).map((column, power) => [
    ...column,
    ...Array.from({ length: degree }, (_, row) => (row + 1 === power ? pull : 0)),
  ]);
  return solveLeastSquares(columns, [...points.map(({ y }) => y), ...Array(degree).fill(0)]);
}

export function evaluatePolynomial(coefficients: number[], x: number): number {
  return coefficients.reduceRight((sum, coefficient) => sum * x + coefficient, 0);
}

/** y − ŷ for each point. */
export function polynomialErrors(coefficients: number[], points: Point[]): number[] {
  return points.map(({ x, y }) => y - evaluatePolynomial(coefficients, x));
}

/** Made-up points that sit exactly on y = 10 − 6x + x², so the working in the notes has whole numbers. */
export const PARABOLA_POINTS: Point[] = [
  { x: 1, y: 5 },
  { x: 2, y: 2 },
  { x: 3, y: 1 },
  { x: 4, y: 2 },
  { x: 5, y: 5 },
  { x: 6, y: 10 },
  { x: 7, y: 17 },
];

/** Σ (y − ŷ)² for a polynomial. */
export function polynomialSquaredError(coefficients: number[], points: Point[]): number {
  return polynomialErrors(coefficients, points).reduce((sum, error) => sum + error ** 2, 0);
}
