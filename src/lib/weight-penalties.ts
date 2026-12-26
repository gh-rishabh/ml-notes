/** L1 and L2 penalties, and how each one pulls a weight towards 0 at every update. */

/** Keras's L2: strength × the sum of squared weights. */
export function l2Penalty(weights: number[], strength: number): number {
  return strength * weights.reduce((total, weight) => total + weight * weight, 0);
}

/** Keras's L1: strength × the sum of the weights' sizes. */
export function l1Penalty(weights: number[], strength: number): number {
  return strength * weights.reduce((total, weight) => total + Math.abs(weight), 0);
}

/** L2 alone: every step multiplies the weight by (1 − η·λ), so it shrinks but never reaches 0. */
export function shrinkWithL2(
  start: number,
  learningRate: number,
  strength: number,
  steps: number,
): number[] {
  const path = [start];
  for (let step = 1; step <= steps; step += 1)
    path.push(path[step - 1]! * (1 - learningRate * strength));
  return path;
}

/** L1 alone: every step takes η·λ off the weight's size, so it reaches 0 and stays there. */
export function shrinkWithL1(
  start: number,
  learningRate: number,
  strength: number,
  steps: number,
): number[] {
  const path = [start];
  for (let step = 1; step <= steps; step += 1) {
    const previous = path[step - 1]!;
    path.push(Math.sign(previous) * Math.max(0, Math.abs(previous) - learningRate * strength));
  }
  return path;
}

/** The share of weights whose size is below a threshold. */
export function shareBelow(weights: number[], threshold: number): number {
  return weights.filter((weight) => Math.abs(weight) < threshold).length / weights.length;
}
