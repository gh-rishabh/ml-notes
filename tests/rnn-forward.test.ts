import { describe, expect, it } from 'vitest';
import {
  SAMPLE_REVIEWS,
  SAMPLE_RNN_WEIGHTS,
  multiply,
  rnnParameterCount,
  runRnn,
  sigmoid,
} from '../src/lib/rnn-forward';

describe('parameters', () => {
  it('has 31 for 5 inputs, 3 hidden units and 1 output: 27 weights and 4 biases', () => {
    const count = rnnParameterCount(5, 3);
    expect(count.total).toBe(31);
    expect(count.input + count.recurrent + count.output).toBe(27);
    expect(count.bias + count.outputBias).toBe(4);
  });
});

describe('forward propagation', () => {
  const run = runRnn(SAMPLE_REVIEWS[0]!);

  it('starts from a state of zeros and has one state per word', () => {
    expect(run.states[0]).toEqual([0, 0, 0]);
    expect(run.states.length).toBe(4);
    expect(run.inputs.map((input) => input.length)).toEqual([5, 5, 5]);
  });

  it('uses only the word at step 1, because the old state is zero', () => {
    const expected = SAMPLE_RNN_WEIGHTS.input[0]!.map((value, index) =>
      Math.tanh(value + SAMPLE_RNN_WEIGHTS.bias[index]!),
    );
    run.states[1]!.forEach((value, index) => expect(value).toBeCloseTo(expected[index]!, 10));
  });

  it('adds the old state through the recurrent weights at step 2', () => {
    const fromState = multiply(run.states[1]!, SAMPLE_RNN_WEIGHTS.recurrent);
    const expected = SAMPLE_RNN_WEIGHTS.input[1]!.map((value, index) =>
      Math.tanh(value + fromState[index]! + SAMPLE_RNN_WEIGHTS.bias[index]!),
    );
    run.states[2]!.forEach((value, index) => expect(value).toBeCloseTo(expected[index]!, 10));
  });

  it('keeps every state between −1 and 1, and the prediction between 0 and 1', () => {
    for (const review of SAMPLE_REVIEWS) {
      const result = runRnn(review);
      expect(result.states.flat().every((value) => value > -1 && value < 1)).toBe(true);
      expect(result.prediction).toBeCloseTo(sigmoid(result.outputSum), 12);
    }
  });

  it('gives different predictions for different word orders', () => {
    expect(runRnn(['movie', 'not', 'was', 'good']).prediction).not.toBeCloseTo(
      runRnn(SAMPLE_REVIEWS[2]!).prediction,
      6,
    );
  });
});
