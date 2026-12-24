import { binaryCrossEntropy } from './loss-functions';
import { sigmoid } from './sigmoid';

export interface Student {
  hours: number;
  passed: 0 | 1;
}

/** The seven students from the lecture. */
export const STUDENTS: Student[] = [
  { hours: 2, passed: 0 },
  { hours: 3, passed: 0 },
  { hours: 4, passed: 0 },
  { hours: 5, passed: 1 },
  { hours: 6, passed: 1 },
  { hours: 7, passed: 1 },
  { hours: 12, passed: 1 },
];

/** Sample θ values, chosen so that 6 hours gives 0.85 as in the lecture. */
export const PASS_MODEL = { intercept: -5.2, slope: 1.15 };

/** ŷ = σ(θ₀ + θ₁x), the probability of passing. */
export function passProbability(hours: number): number {
  return sigmoid(PASS_MODEL.intercept + PASS_MODEL.slope * hours);
}

/** The least squares line through the 0s and 1s, which is what linear regression would do. */
export function fitStraightLine(students: Student[]): { intercept: number; slope: number } {
  const meanHours = students.reduce((sum, s) => sum + s.hours, 0) / students.length;
  const meanPassed = students.reduce((sum, s) => sum + s.passed, 0) / students.length;
  const together = students.reduce(
    (sum, s) => sum + (s.hours - meanHours) * (s.passed - meanPassed),
    0,
  );
  const spread = students.reduce((sum, s) => sum + (s.hours - meanHours) ** 2, 0);
  const slope = together / spread;
  return { slope, intercept: meanPassed - slope * meanHours };
}

/** J(θ), the average log loss of the pass model over the seven students. */
export function averageLogLoss(): number {
  const losses = STUDENTS.map(({ hours, passed }) =>
    binaryCrossEntropy(passed, passProbability(hours)),
  );
  return losses.reduce((sum, loss) => sum + loss, 0) / losses.length;
}

/** Five sample rows that give MSE with a sigmoid more than one valley. The intercept is fixed. */
const WAVY_ROWS: { x: number; y: 0 | 1 }[] = [
  { x: -0.5, y: 1 },
  { x: 4.5, y: 1 },
  { x: 1, y: 0 },
  { x: 4.5, y: 1 },
  { x: -0.5, y: 0 },
];
const WAVY_INTERCEPT = 1.5;
const averageOverRows = (loss: (y: 0 | 1, z: number) => number) => (slope: number) =>
  WAVY_ROWS.reduce((sum, { x, y }) => sum + loss(y, WAVY_INTERCEPT + slope * x), 0) /
  WAVY_ROWS.length;

/** Both costs of the same model on the same rows, for a given θ₁. */
export const squaredCost = averageOverRows((y, z) => (y - sigmoid(z)) ** 2);
export const logLossCost = averageOverRows((y, z) => binaryCrossEntropy(y, sigmoid(z)));
