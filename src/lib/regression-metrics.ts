const average = (values: number[]) => values.reduce((sum, value) => sum + value, 0) / values.length;

/** MSE = 1/n Σ (y − ŷ)², from a list of errors. */
export function meanSquaredError(errors: number[]): number {
  return average(errors.map((error) => error ** 2));
}

/** MAE = 1/n Σ |y − ŷ| */
export function meanAbsoluteError(errors: number[]): number {
  return average(errors.map(Math.abs));
}

/** RMSE = √MSE, which brings the unit back to the unit of y. */
export function rootMeanSquaredError(errors: number[]): number {
  return Math.sqrt(meanSquaredError(errors));
}

/** SS_total: the squared error you get by always predicting the average. */
export function squaredErrorFromAverage(actual: number[]): number {
  const mean = average(actual);
  return actual.reduce((sum, y) => sum + (y - mean) ** 2, 0);
}

/** R² = 1 − SS_res / SS_total */
export function rSquared(residualSquares: number, totalSquares: number): number {
  return 1 - residualSquares / totalSquares;
}

/** Adjusted R² = 1 − (1 − R²)(N − 1) / (N − P − 1) */
export function adjustedRSquared(rSquaredValue: number, points: number, features: number): number {
  if (points - features - 1 <= 0) throw new Error('Needs more points than features plus one.');
  return 1 - ((1 - rSquaredValue) * (points - 1)) / (points - features - 1);
}
