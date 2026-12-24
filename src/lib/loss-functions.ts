/** Loss for one row of a regression problem: (y − ŷ)². */
export function squaredError(actual: number, predicted: number): number {
  return (actual - predicted) ** 2;
}

/** Loss for one row: |y − ŷ|. Big errors are not magnified, so outliers matter less. */
export function absoluteError(actual: number, predicted: number): number {
  return Math.abs(actual - predicted);
}

/** Squared error for small errors, absolute error beyond delta. Delta decides what counts as an outlier. */
export function huberLoss(actual: number, predicted: number, delta: number): number {
  const error = Math.abs(actual - predicted);
  return error <= delta ? 0.5 * error ** 2 : delta * error - 0.5 * delta ** 2;
}

/** −[y log ŷ + (1 − y) log(1 − ŷ)], with the natural log as in Keras. */
export function binaryCrossEntropy(actual: 0 | 1, predicted: number): number {
  return -(actual * Math.log(predicted) + (1 - actual) * Math.log(1 - predicted));
}

/** −Σ yⱼ log ŷⱼ. With one-hot labels only the true class's term is left. */
export function categoricalCrossEntropy(oneHot: number[], predicted: number[]): number {
  if (oneHot.length !== predicted.length) throw new Error('Each class needs one prediction.');
  return -oneHot.reduce(
    (sum, label, index) => sum + (label ? label * Math.log(predicted[index]!) : 0),
    0,
  );
}

/** e^zᵢ / Σ e^zⱼ. Turns scores into probabilities that add up to 1. */
export function softmax(scores: number[]): number[] {
  const largest = Math.max(...scores);
  const exponents = scores.map((score) => Math.exp(score - largest));
  const total = exponents.reduce((sum, value) => sum + value, 0);
  return exponents.map((value) => value / total);
}

/** The cost: the average loss over every row of a batch. */
export function averageLoss(losses: number[]): number {
  if (losses.length === 0) throw new Error('The cost needs at least one row.');
  return losses.reduce((sum, loss) => sum + loss, 0) / losses.length;
}
