/**
 * The notes' tiny 2-2-1 sigmoid network learning from one student.
 * Each try is a forward pass, then one gradient descent step on the log loss.
 */
import { formatNumber } from './format';
import { sigmoid } from './sigmoid';

export interface TinyNetwork {
  /** Input 1 and input 2 into hidden node 1, the same into hidden node 2, then both hidden nodes into the output. */
  weights: [number, number, number, number, number, number];
  /** Hidden node 1, hidden node 2, output. */
  biases: [number, number, number];
}

export interface LearningTry {
  before: TinyNetwork;
  after: TinyNetwork;
  hiddenSums: [number, number];
  hidden: [number, number];
  outputSum: number;
  prediction: number;
}

/** The weights and biases of the worked example in the forward propagation note. */
export const NOTE_NETWORK: TinyNetwork = { weights: [0.5, 1, -1, 0.5, 1, 1], biases: [0, 0, -1] };

export function runTry(
  network: TinyNetwork,
  [x1, x2]: [number, number],
  answer: number,
  learningRate: number,
): LearningTry {
  const [w1, w2, w3, w4, w5, w6] = network.weights;
  const [b1, b2, b3] = network.biases;
  const hiddenSums: [number, number] = [w1 * x1 + w2 * x2 + b1, w3 * x1 + w4 * x2 + b2];
  const hidden: [number, number] = [sigmoid(hiddenSums[0]), sigmoid(hiddenSums[1])];
  const outputSum = w5 * hidden[0] + w6 * hidden[1] + b3;
  const prediction = sigmoid(outputSum);

  // With sigmoid and log loss, the slope at the output is simply prediction − answer.
  const outputSlope = prediction - answer;
  const slope1 = outputSlope * w5 * hidden[0] * (1 - hidden[0]);
  const slope2 = outputSlope * w6 * hidden[1] * (1 - hidden[1]);
  const after: TinyNetwork = {
    weights: [
      w1 - learningRate * slope1 * x1,
      w2 - learningRate * slope1 * x2,
      w3 - learningRate * slope2 * x1,
      w4 - learningRate * slope2 * x2,
      w5 - learningRate * outputSlope * hidden[0],
      w6 - learningRate * outputSlope * hidden[1],
    ],
    biases: [
      b1 - learningRate * slope1,
      b2 - learningRate * slope2,
      b3 - learningRate * outputSlope,
    ],
  };
  return { before: network, after, hiddenSums, hidden, outputSum, prediction };
}

export function runTries(
  inputs: [number, number],
  answer: number,
  learningRate: number,
  count: number,
): LearningTry[] {
  const tries: LearningTry[] = [];
  for (let i = 0; i < count; i++) {
    const network = tries.at(-1)?.after ?? NOTE_NETWORK;
    tries.push(runTry(network, inputs, answer, learningRate));
  }
  return tries;
}

/** 0.5 instead of 0.50, and 1 instead of 1.00, the way the note writes weights. */
export function formatWeight(value: number): string {
  const text = formatNumber(value, 2);
  return text.includes('.') ? text.replace(/\.?0+$/, '') : text;
}
