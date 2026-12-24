export interface Person {
  weight: number;
  height: number;
}

export interface Line {
  /** θ₀, the prediction when x is 0. */
  intercept: number;
  /** θ₁, the change in the prediction when x goes up by 1. */
  slope: number;
}

/** Made-up people for the notes, chosen so the best line has round numbers. */
export const SAMPLE_PEOPLE: Person[] = [
  { weight: 45, height: 150 },
  { weight: 55, height: 146 },
  { weight: 65, height: 170 },
  { weight: 75, height: 162 },
  { weight: 85, height: 182 },
];

/** ŷ = θ₀ + θ₁x */
export function predictHeight(line: Line, weight: number): number {
  return line.intercept + line.slope * weight;
}

/** Σ (y − ŷ)², the number that the best fit line makes as small as possible. */
export function totalSquaredError(line: Line, people: Person[]): number {
  return people.reduce(
    (sum, { weight, height }) => sum + (height - predictHeight(line, weight)) ** 2,
    0,
  );
}

/** The line with the smallest total squared error, found with the least squares formula. */
export function findBestFitLine(people: Person[]): Line {
  if (people.length < 2) throw new Error('A line needs at least two points.');
  const meanWeight = people.reduce((sum, p) => sum + p.weight, 0) / people.length;
  const meanHeight = people.reduce((sum, p) => sum + p.height, 0) / people.length;
  const together = people.reduce(
    (sum, p) => sum + (p.weight - meanWeight) * (p.height - meanHeight),
    0,
  );
  const spread = people.reduce((sum, p) => sum + (p.weight - meanWeight) ** 2, 0);
  if (spread === 0) throw new Error('The weights must not all be the same.');
  const slope = together / spread;
  return { slope, intercept: meanHeight - slope * meanWeight };
}
