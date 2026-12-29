/** A small stacked (deep) RNN worked out word by word and layer by layer, and parameter counts for stacked layers in Keras. */
import { denseLayer, sigmoid, type Matrix, type Vector } from './lstm-cell';

/** A made-up three-word review. Each word is one-hot: 3 numbers with a single 1. */
export const STACKED_WORDS: { word: string; vector: Vector }[] = [
  { word: 'cat', vector: [1, 0, 0] },
  { word: 'mat', vector: [0, 1, 0] },
  { word: 'rat', vector: [0, 0, 1] },
];

export interface StackedLayer {
  /** One row per unit, reading the input from below (the word, or the layer under it). */
  fromBelow: Matrix;
  /** One row per unit, reading this layer's own memory from the word before. */
  fromLeft: Matrix;
  bias: Vector;
}

/** Layer 1 has 3 units and reads 3 numbers; layer 2 has 2 units and reads layer 1's 3. A sample, not trained. */
export const SAMPLE_STACKED_LAYERS: StackedLayer[] = [
  {
    fromBelow: [
      [0.8, -0.5, 0.2],
      [-0.3, 0.9, 0.4],
      [0.5, 0.1, -0.7],
    ],
    fromLeft: [
      [0.4, 0.1, -0.2],
      [-0.1, 0.3, 0.2],
      [0.2, -0.3, 0.5],
    ],
    bias: [0, 0.1, -0.1],
  },
  {
    fromBelow: [
      [0.6, -0.4, 0.3],
      [-0.5, 0.7, 0.2],
    ],
    fromLeft: [
      [0.5, -0.2],
      [0.3, 0.4],
    ],
    bias: [0.1, 0],
  },
];

export const SAMPLE_OUTPUT_LAYER = { weights: [[0.9, -0.6]], bias: [0.2] };

/** hₜ⁽ˡ⁾ = tanh(U⁽ˡ⁾ · hₜ⁽ˡ⁻¹⁾ + W⁽ˡ⁾ · hₜ₋₁⁽ˡ⁾ + b⁽ˡ⁾), where hₜ⁽⁰⁾ is the word itself. */
export function stackedCell(layer: StackedLayer, fromBelow: Vector, fromLeft: Vector): Vector {
  const weights = layer.fromBelow.map((row, unit) => [...row, ...layer.fromLeft[unit]!]);
  return denseLayer(weights, layer.bias, [...fromBelow, ...fromLeft], Math.tanh);
}

/** Every cell of the grid: states[t][l] is the output of layer l at word t (both counted from 0). */
export function runStackedRnn(words: Vector[], layers: StackedLayer[]) {
  const states: Vector[][] = [];
  words.forEach((word, time) => {
    const column: Vector[] = [];
    layers.forEach((layer, depth) => {
      const fromBelow = depth === 0 ? word : column[depth - 1]!;
      const fromLeft = time === 0 ? layer.bias.map(() => 0) : states[time - 1]![depth]!;
      column.push(stackedCell(layer, fromBelow, fromLeft));
    });
    states.push(column);
  });
  const top = states[states.length - 1]![layers.length - 1]!;
  const output = denseLayer(
    SAMPLE_OUTPUT_LAYER.weights,
    SAMPLE_OUTPUT_LAYER.bias,
    top,
    sigmoid,
  )[0]!;
  return { states, output };
}

export type RecurrentKind = 'rnn' | 'lstm' | 'gru';

/** Parameters of one recurrent layer in Keras with `units` units reading `inputs` numbers. Keras's GRU keeps two biases per layer. */
export function recurrentLayerParameters(kind: RecurrentKind, units: number, inputs: number) {
  const simple = units * (units + inputs) + units;
  if (kind === 'lstm') return 4 * simple;
  if (kind === 'gru') return 3 * (simple + units);
  return simple;
}

/** Embedding, then stacked recurrent layers, then one sigmoid unit: the parameters of each, and the total. */
export function stackedModelParameters(
  kind: RecurrentKind,
  vocabulary: number,
  embedding: number,
  unitsPerLayer: number[],
) {
  const embeddingCount = vocabulary * embedding;
  const recurrent = unitsPerLayer.map((units, index) =>
    recurrentLayerParameters(kind, units, index === 0 ? embedding : unitsPerLayer[index - 1]!),
  );
  const dense = unitsPerLayer[unitsPerLayer.length - 1]! + 1;
  return {
    embedding: embeddingCount,
    recurrent,
    dense,
    total: embeddingCount + recurrent.reduce((sum, count) => sum + count, 0) + dense,
  };
}
