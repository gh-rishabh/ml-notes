/** A small bidirectional RNN worked out in both directions, and parameter counts for Keras's Bidirectional wrapper. */
import { denseLayer, type Matrix, type Vector } from './lstm-cell';
import { recurrentLayerParameters, type RecurrentKind } from './stacked-rnn';

/** Five words, each one-hot: 5 numbers with a single 1. */
export const BIDIRECTIONAL_VOCABULARY = ['Amazon', 'is', 'a', 'website', 'river'] as const;

export const BIDIRECTIONAL_SENTENCES = [
  ['Amazon', 'is', 'a', 'website'],
  ['Amazon', 'is', 'a', 'river'],
] as const;

export const oneHot = (word: string): Vector =>
  BIDIRECTIONAL_VOCABULARY.map((entry) => (entry === word ? 1 : 0));

export interface DirectionWeights {
  /** One row per unit, reading the word. */
  fromWord: Matrix;
  /** One row per unit, reading this direction's memory. */
  fromMemory: Matrix;
  bias: Vector;
}

/** Two units in each direction. A sample, not trained. */
export const SAMPLE_FORWARD_WEIGHTS: DirectionWeights = {
  fromWord: [
    [0.5, -0.3, 0.2, 0.7, -0.6],
    [0.1, 0.4, -0.5, 0.6, 0.8],
  ],
  fromMemory: [
    [0.3, -0.2],
    [0.2, 0.4],
  ],
  bias: [0, 0.1],
};

export const SAMPLE_BACKWARD_WEIGHTS: DirectionWeights = {
  fromWord: [
    [0.2, 0.1, -0.2, 0.9, -0.9],
    [-0.1, 0.2, 0.1, -0.8, 0.8],
  ],
  fromMemory: [
    [1.1, 0.2],
    [-0.2, 1.1],
  ],
  bias: [0.1, 0],
};

/** h = tanh(U · x + W · memory + b) for one direction at one word. */
export function directionStep(weights: DirectionWeights, word: Vector, memory: Vector): Vector {
  const rows = weights.fromWord.map((row, unit) => [...row, ...weights.fromMemory[unit]!]);
  return denseLayer(rows, weights.bias, [...word, ...memory], Math.tanh);
}

/**
 * The forward RNN reads words 1 → n, the backward RNN reads n → 1, each from a memory of zeros.
 * Both lists are indexed by word, so forward[t] and backward[t] belong to the same word.
 */
export function runBidirectional(
  words: readonly string[],
  forwardWeights = SAMPLE_FORWARD_WEIGHTS,
  backwardWeights = SAMPLE_BACKWARD_WEIGHTS,
) {
  const inputs = words.map(oneHot);
  const forward: Vector[] = [];
  inputs.forEach((input, time) => {
    const memory = time === 0 ? forwardWeights.bias.map(() => 0) : forward[time - 1]!;
    forward.push(directionStep(forwardWeights, input, memory));
  });
  const backward: Vector[] = Array(inputs.length);
  for (let time = inputs.length - 1; time >= 0; time -= 1) {
    const memory =
      time === inputs.length - 1 ? backwardWeights.bias.map(() => 0) : backward[time + 1]!;
    backward[time] = directionStep(backwardWeights, inputs[time]!, memory);
  }
  const joined = forward.map((state, time) => [...state, ...backward[time]!]);
  return { forward, backward, joined };
}

export type MergeMode = 'concat' | 'sum' | 'mul' | 'ave';

/** The numbers the next layer reads from a Bidirectional layer: concat joins the two halves, the others combine them number by number. */
export const mergedSize = (units: number, mode: MergeMode) =>
  mode === 'concat' ? 2 * units : units;

/** A Bidirectional layer holds two full copies of the wrapped layer, each with its own weights. */
export function bidirectionalParameters(
  kind: RecurrentKind,
  units: number,
  inputs: number,
  mode: MergeMode = 'concat',
) {
  const oneDirection = recurrentLayerParameters(kind, units, inputs);
  const outputSize = mergedSize(units, mode);
  return {
    oneDirection,
    bidirectional: 2 * oneDirection,
    outputSize,
    denseAfter: outputSize + 1,
  };
}
