/** Forward propagation through a small RNN: 5 inputs (one-hot words), 3 hidden units with tanh, 1 sigmoid output. */
import { oneHot } from './sequence-input';

export type Vector = number[];
export type Matrix = number[][];

export const RNN_VOCABULARY = ['movie', 'was', 'good', 'bad', 'not'];

export const SAMPLE_REVIEWS: string[][] = [
  ['movie', 'was', 'good'],
  ['movie', 'was', 'bad'],
  ['movie', 'was', 'not', 'good'],
];

export interface RnnWeights {
  /** Input to hidden, one row per input feature: features × units. */
  input: Matrix;
  /** Hidden to hidden, the recurrent weights: units × units. */
  recurrent: Matrix;
  bias: Vector;
  /** Hidden to output: one weight per unit. */
  output: Vector;
  outputBias: number;
}

/** Small made-up weights, not trained ones, so the steps can be followed with real numbers. */
export const SAMPLE_RNN_WEIGHTS: RnnWeights = {
  input: [
    [0.2, -0.3, 0.1],
    [0.1, 0.2, -0.1],
    [0.8, -0.4, 0.3],
    [-0.7, 0.5, -0.2],
    [-0.2, 0.1, 0.9],
  ],
  recurrent: [
    [0.4, -0.2, 0.1],
    [0.3, 0.5, -0.3],
    [-0.6, 0.2, 0.4],
  ],
  bias: [0.05, -0.05, 0],
  output: [1.2, -0.9, 0.4],
  outputBias: -0.1,
};

/** Row vector times matrix. */
export function multiply(vector: Vector, matrix: Matrix): Vector {
  return matrix[0]!.map((_, column) =>
    vector.reduce((sum, value, row) => sum + value * matrix[row]![column]!, 0),
  );
}

export const sigmoid = (value: number) => 1 / (1 + Math.exp(-value));

/** One time step: z = x·Wᵢ + h·Wₕ + b, and the new state is tanh(z). */
export function rnnStep(
  input: Vector,
  previous: Vector,
  weights: RnnWeights,
): { sum: Vector; state: Vector } {
  const fromInput = multiply(input, weights.input);
  const fromState = multiply(previous, weights.recurrent);
  const sum = fromInput.map((value, index) => value + fromState[index]! + weights.bias[index]!);
  return { sum, state: sum.map(Math.tanh) };
}

export interface RnnRun {
  inputs: Vector[];
  /** states[0] is the starting state of zeros; states[t] comes after word t. */
  states: Vector[];
  sums: Vector[];
  outputSum: number;
  prediction: number;
}

/** Reads the words one per step, then makes one prediction from the last state (many-to-one). */
export function runRnn(words: string[], weights: RnnWeights = SAMPLE_RNN_WEIGHTS): RnnRun {
  const inputs = words.map((word) => oneHot(word, RNN_VOCABULARY));
  const states: Vector[] = [weights.bias.map(() => 0)];
  const sums: Vector[] = [];
  for (const input of inputs) {
    const { sum, state } = rnnStep(input, states.at(-1)!, weights);
    sums.push(sum);
    states.push(state);
  }
  const outputSum =
    states.at(-1)!.reduce((sum, value, index) => sum + value * weights.output[index]!, 0) +
    weights.outputBias;
  return { inputs, states, sums, outputSum, prediction: sigmoid(outputSum) };
}

/** Trainable parameters of a simple RNN layer with a dense output layer on top. */
export function rnnParameterCount(features: number, units: number, outputs = 1) {
  const parts = {
    input: features * units,
    recurrent: units * units,
    bias: units,
    output: units * outputs,
    outputBias: outputs,
  };
  return { ...parts, total: Object.values(parts).reduce((sum, value) => sum + value, 0) };
}
