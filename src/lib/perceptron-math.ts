/** z = w1x1 + w2x2 + ... + b */
export function weightedSum(inputs: number[], weights: number[], bias: number): number {
  if (inputs.length !== weights.length) {
    throw new Error('A perceptron needs one weight for each input.');
  }
  return inputs.reduce((sum, input, index) => sum + input * weights[index]!, bias);
}

/** 1 if z is 0 or more, else 0. The rounding hides tiny floating-point errors. */
export function stepFunction(z: number): 0 | 1 {
  return Math.round(z * 1e9) / 1e9 >= 0 ? 1 : 0;
}
