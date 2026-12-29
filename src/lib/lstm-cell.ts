/** One step of an LSTM cell, worked out with real numbers, plus its parameter count. */

export type Vector = number[];
export type Matrix = number[][];

export const sigmoid = (value: number) => 1 / (1 + Math.exp(-value));

/** A small layer: one row of weights per unit, then a bias, then the activation on each unit. */
export function denseLayer(
  weights: Matrix,
  bias: Vector,
  input: Vector,
  activation: (value: number) => number,
): Vector {
  return weights.map((row, unit) =>
    activation(row.reduce((sum, weight, index) => sum + weight * input[index]!, bias[unit]!)),
  );
}

export const multiplyEach = (left: Vector, right: Vector) =>
  left.map((value, index) => value * right[index]!);
export const addEach = (left: Vector, right: Vector) =>
  left.map((value, index) => value + right[index]!);

export interface LstmWeights {
  forget: { weights: Matrix; bias: Vector };
  input: { weights: Matrix; bias: Vector };
  candidate: { weights: Matrix; bias: Vector };
  output: { weights: Matrix; bias: Vector };
}

export interface LstmStep {
  joined: Vector;
  forgetGate: Vector;
  kept: Vector;
  candidate: Vector;
  inputGate: Vector;
  added: Vector;
  cell: Vector;
  cellTanh: Vector;
  outputGate: Vector;
  hidden: Vector;
}

/** fₜ, c̃ₜ, iₜ and oₜ all read [hₜ₋₁, xₜ]; then cₜ = fₜ ⊙ cₜ₋₁ + iₜ ⊙ c̃ₜ and hₜ = oₜ ⊙ tanh(cₜ). */
export function lstmStep(
  input: Vector,
  previousHidden: Vector,
  previousCell: Vector,
  weights: LstmWeights,
): LstmStep {
  const joined = [...previousHidden, ...input];
  const forgetGate = denseLayer(weights.forget.weights, weights.forget.bias, joined, sigmoid);
  const candidate = denseLayer(
    weights.candidate.weights,
    weights.candidate.bias,
    joined,
    Math.tanh,
  );
  const inputGate = denseLayer(weights.input.weights, weights.input.bias, joined, sigmoid);
  const outputGate = denseLayer(weights.output.weights, weights.output.bias, joined, sigmoid);
  const kept = multiplyEach(forgetGate, previousCell);
  const added = multiplyEach(inputGate, candidate);
  const cell = addEach(kept, added);
  const cellTanh = cell.map(Math.tanh);
  return {
    joined,
    forgetGate,
    kept,
    candidate,
    inputGate,
    added,
    cell,
    cellTanh,
    outputGate,
    hidden: multiplyEach(outputGate, cellTanh),
  };
}

/** A made-up example: 3 units, inputs of 4 numbers, so every layer has a 3 × 7 weight matrix. */
export const SAMPLE_INPUT = [0, 1, 0, 0];
export const SAMPLE_PREVIOUS_HIDDEN = [0.2, -0.1, 0.4];
export const SAMPLE_PREVIOUS_CELL = [4, 5, 6];
export const SAMPLE_LSTM_WEIGHTS: LstmWeights = {
  forget: {
    weights: [
      [0.3, -0.2, 0.1, 0.2, 0.4, -0.1, 0.0],
      [-0.1, 0.2, 0.3, -0.3, -0.5, 0.2, 0.1],
      [0.2, 0.1, -0.2, 0.1, 0.3, 0.0, -0.2],
    ],
    bias: [2.4, -2.0, 0.4],
  },
  input: {
    weights: [
      [0.1, 0.3, -0.2, 0.0, -0.4, 0.2, 0.1],
      [-0.2, 0.1, 0.4, 0.2, 0.6, -0.1, 0.0],
      [0.3, -0.3, 0.1, -0.1, 0.2, 0.1, 0.3],
    ],
    bias: [-1.6, 1.4, 0.0],
  },
  candidate: {
    weights: [
      [0.2, 0.1, -0.1, 0.3, 0.5, -0.2, 0.1],
      [-0.3, 0.2, 0.1, -0.2, -0.4, 0.3, 0.2],
      [0.1, -0.1, 0.3, 0.2, 0.6, 0.0, -0.1],
    ],
    bias: [0.1, -0.5, 0.4],
  },
  output: {
    weights: [
      [0.2, -0.1, 0.3, 0.1, 0.2, 0.0, 0.1],
      [0.1, 0.2, -0.1, 0.0, -0.3, 0.2, 0.2],
      [-0.2, 0.3, 0.2, 0.1, 0.4, -0.1, 0.0],
    ],
    bias: [0.8, 0.1, 1.6],
  },
};

/** Parameters in each of the 4 layers, and in the whole LSTM layer. */
export function lstmParameterCount(units: number, inputs: number) {
  const perLayer = units * (units + inputs) + units;
  return { perLayer, total: 4 * perLayer };
}

/** The memory after `steps` steps with the same forget gate, input gate and candidate every step. */
export function memoryAfterSteps(
  start: Vector,
  candidate: Vector,
  forget: number,
  input: number,
  steps: number,
): Vector {
  let memory = start;
  for (let step = 0; step < steps; step++)
    memory = memory.map((value, index) => forget * value + input * candidate[index]!);
  return memory;
}
