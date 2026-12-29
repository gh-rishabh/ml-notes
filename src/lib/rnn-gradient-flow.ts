/**
 * How much of the learning signal from the last step reaches each earlier step of a tiny RNN with one hidden unit.
 * Going back one step multiplies the signal by the slope of the activation there and by the memory weight.
 */

export type RecurrentActivation = 'tanh' | 'relu';

/** A fixed, made-up sequence of 20 inputs. */
export const SAMPLE_INPUTS = [1, 0, 1, 1, 0, 1, 0, 0, 1, 1, 0, 1, 1, 0, 0, 1, 0, 1, 1, 0];
export const SAMPLE_INPUT_WEIGHT = 0.5;

const activate = (value: number, activation: RecurrentActivation) =>
  activation === 'tanh' ? Math.tanh(value) : Math.max(0, value);

/** Slope of the activation at a sum: between 0 and 1 for tanh, exactly 0 or 1 for ReLU. */
export function activationSlope(value: number, activation: RecurrentActivation): number {
  return activation === 'tanh' ? 1 - Math.tanh(value) ** 2 : value > 0 ? 1 : 0;
}

/** The sums z at each step of the forward pass, starting from a state of 0. */
export function forwardSums(
  memoryWeight: number,
  activation: RecurrentActivation,
  inputs = SAMPLE_INPUTS,
): number[] {
  const sums: number[] = [];
  let state = 0;
  for (const input of inputs) {
    const sum = SAMPLE_INPUT_WEIGHT * input + memoryWeight * state;
    sums.push(sum);
    state = activate(sum, activation);
  }
  return sums;
}

/** Size of the signal reaching each step, with the last step's signal as 1. */
export function signalReaching(
  memoryWeight: number,
  activation: RecurrentActivation,
  inputs = SAMPLE_INPUTS,
): number[] {
  const sums = forwardSums(memoryWeight, activation, inputs);
  const signal = new Array<number>(inputs.length);
  signal[inputs.length - 1] = 1;
  for (let step = inputs.length - 1; step > 0; step--)
    signal[step - 1] = signal[step]! * activationSlope(sums[step]!, activation) * memoryWeight;
  return signal.map(Math.abs);
}

/** Total size of the update: all the steps' signals added up. */
export const updateSize = (signals: number[]) => signals.reduce((sum, value) => sum + value, 0);

/** Gradient clipping: if the update is bigger than the limit, shrink every part by the same factor. */
export function clipToSize(signals: number[], limit: number): number[] {
  const size = updateSize(signals);
  return size > limit ? signals.map((value) => (value * limit) / size) : signals;
}
