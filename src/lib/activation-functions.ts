/** Activation functions and their slopes, as used in the notes on activation functions. */
import { sigmoid } from './sigmoid';

export const SELU_LAMBDA = 1.0507;
export const SELU_ALPHA = 1.6733;

export interface ActivationFunction {
  name: string;
  value: (z: number, setting?: number) => number;
  slope: (z: number, setting?: number) => number;
}

export const ACTIVATIONS: Record<string, ActivationFunction> = {
  sigmoid: {
    name: 'Sigmoid',
    value: (z) => sigmoid(z),
    slope: (z) => sigmoid(z) * (1 - sigmoid(z)),
  },
  tanh: {
    name: 'Tanh',
    value: (z) => Math.tanh(z),
    slope: (z) => 1 - Math.tanh(z) ** 2,
  },
  relu: {
    name: 'ReLU',
    value: (z) => Math.max(0, z),
    // The slope at exactly 0 does not exist; libraries use 0 there.
    slope: (z) => (z > 0 ? 1 : 0),
  },
  leakyRelu: {
    name: 'Leaky ReLU',
    value: (z) => (z > 0 ? z : 0.01 * z),
    slope: (z) => (z > 0 ? 1 : 0.01),
  },
  prelu: {
    name: 'PReLU',
    value: (z, a = 0.25) => (z > 0 ? z : a * z),
    slope: (z, a = 0.25) => (z > 0 ? 1 : a),
  },
  elu: {
    name: 'ELU',
    value: (z, alpha = 1) => (z > 0 ? z : alpha * (Math.exp(z) - 1)),
    slope: (z, alpha = 1) => (z > 0 ? 1 : alpha * Math.exp(z)),
  },
  selu: {
    name: 'SELU',
    value: (z) => (z > 0 ? SELU_LAMBDA * z : SELU_LAMBDA * SELU_ALPHA * (Math.exp(z) - 1)),
    slope: (z) => (z > 0 ? SELU_LAMBDA : SELU_LAMBDA * SELU_ALPHA * Math.exp(z)),
  },
};

/** One dense layer with no activation: output = W·x + b. */
export function linearLayer(weights: number[][], bias: number[], input: number[]): number[] {
  return weights.map((row, index) =>
    row.reduce((sum, weight, k) => sum + weight * input[k]!, bias[index]!),
  );
}
