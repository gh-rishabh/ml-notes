/** σ(z) = 1 / (1 + e^−z). Turns any number into a probability between 0 and 1. */
export function sigmoid(z: number): number {
  return 1 / (1 + Math.exp(-z));
}

/**
 * An output perceptron that takes other perceptrons' probabilities as its inputs:
 * σ(w₁p₁ + w₂p₂ + … + b).
 */
export function combineProbabilities(
  probabilities: number[],
  weights: number[],
  bias: number,
): number {
  if (probabilities.length !== weights.length) {
    throw new Error('Each probability needs one weight.');
  }
  const z = probabilities.reduce((sum, p, index) => sum + p * weights[index]!, bias);
  return sigmoid(z);
}
