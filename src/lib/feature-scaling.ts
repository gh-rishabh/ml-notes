/** Standardisation, min-max scaling, and why scaled features make gradient descent's path straight. */

export function mean(values: number[]): number {
  return values.reduce((total, value) => total + value, 0) / values.length;
}

/** Divides by n, as scikit-learn's StandardScaler does. */
export function standardDeviation(values: number[]): number {
  const centre = mean(values);
  return Math.sqrt(
    values.reduce((total, value) => total + (value - centre) ** 2, 0) / values.length,
  );
}

/** z = (x − mean) ÷ std: the mean becomes 0 and the spread 1, with no fixed limits. */
export function standardise(values: number[]): number[] {
  const centre = mean(values);
  const spread = standardDeviation(values);
  return values.map((value) => (value - centre) / spread);
}

/** (x − min) ÷ (max − min): every value lands between 0 and 1. */
export function minMaxScale(values: number[]): number[] {
  const low = Math.min(...values);
  const high = Math.max(...values);
  return values.map((value) => (value - low) / (high - low));
}

/** Sample people for the drawings: age in years and salary in rupees a year. */
export const SAMPLE_PEOPLE = {
  ages: [19, 25, 31, 35, 42, 47, 53, 60],
  salaries: [18000, 32000, 45000, 58000, 76000, 89000, 110000, 150000],
};

export interface BowlPoint {
  w1: number;
  w2: number;
}

/**
 * Gradient descent on a loss bowl (w1 − 3)² + stretch · (w2 − 2)². Unscaled features give a big
 * stretch: a long, narrow bowl. Scaled features give stretch 1: a round bowl.
 */
export function descendBowl(
  stretch: number,
  learningRate: number,
  steps: number,
  start: BowlPoint = { w1: 0.3, w2: 3.6 },
): BowlPoint[] {
  const path = [start];
  let { w1, w2 } = start;
  for (let step = 0; step < steps; step += 1) {
    w1 -= learningRate * 2 * (w1 - 3);
    w2 -= learningRate * 2 * stretch * (w2 - 2);
    path.push({ w1, w2 });
  }
  return path;
}

/** The first step that lands within `tolerance` of the minimum at (3, 2), or null if none does. */
export function stepsToReach(path: BowlPoint[], tolerance = 0.05): number | null {
  const index = path.findIndex((point) => Math.hypot(point.w1 - 3, point.w2 - 2) < tolerance);
  return index === -1 ? null : index;
}

/** The settings used on the page: the biggest steady learning rate for each bowl. */
export const BOWLS = {
  unscaled: { stretch: 25, learningRate: 0.035 },
  scaled: { stretch: 1, learningRate: 0.35 },
};
