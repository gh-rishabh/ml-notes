import { sigmoid } from './sigmoid';

/**
 * One layer: σ(Wᵀ · a + b). The weight matrix has one row per input and one column per node,
 * as in the notes, so each node's weights are a column.
 */
export function forwardLayer(inputs: number[], weights: number[][], biases: number[]): number[] {
  if (weights.length !== inputs.length) {
    throw new Error('The weight matrix needs one row for each input.');
  }
  return biases.map((bias, node) =>
    sigmoid(inputs.reduce((sum, input, row) => sum + input * weights[row]![node]!, bias)),
  );
}

/** Runs the input through every layer. Returns a⁰ (the input), a¹, a² … where the last one is ŷ. */
export function forwardPass(
  input: number[],
  layers: { weights: number[][]; biases: number[] }[],
): number[][] {
  const activations = [input];
  for (const layer of layers) {
    activations.push(forwardLayer(activations.at(-1)!, layer.weights, layer.biases));
  }
  return activations;
}

/** Weights plus biases. Each layer has (inputs × nodes) weights and one bias per node. */
export function countTrainableParameters(nodesPerLayer: number[]): number {
  let total = 0;
  for (let layer = 1; layer < nodesPerLayer.length; layer++) {
    const inputs = nodesPerLayer[layer - 1]!;
    const nodes = nodesPerLayer[layer]!;
    total += inputs * nodes + nodes;
  }
  return total;
}
