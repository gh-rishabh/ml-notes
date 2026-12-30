import { describe, expect, it } from 'vitest';
import {
  REORDER_EXAMPLE,
  SAMPLE_SCORES,
  additiveScore,
  attentionStep,
  contextVector,
  softmax,
  weightCount,
} from '../src/lib/attention';

const rounded = (values: number[]) => values.map((value) => Number(value.toFixed(2)));

describe('softmax', () => {
  it('gives positive weights that add up to 1', () => {
    const weights = softmax([1.8, 2.0, 0.1, 0.4]);
    expect(weights.reduce((sum, value) => sum + value, 0)).toBeCloseTo(1);
    weights.forEach((weight) => expect(weight).toBeGreaterThan(0));
    expect(rounded(weights)).toEqual([0.38, 0.46, 0.07, 0.09]);
  });

  it('does not change when every score moves by the same amount', () => {
    expect(rounded(softmax([1, 2, 3]))).toEqual(rounded(softmax([101, 102, 103])));
  });
});

describe('contextVector', () => {
  it('is a weighted sum the size of one state', () => {
    expect(
      contextVector(
        [0.5, 0.5],
        [
          [2, 0],
          [0, 4],
        ],
      ),
    ).toEqual([1, 2]);
  });
});

describe('attentionStep', () => {
  it('puts most weight on lights for लाइट, and on turn and off for बंद', () => {
    const first = attentionStep(0);
    expect(first.weights.indexOf(Math.max(...first.weights))).toBe(3);
    const second = attentionStep(1);
    expect(second.weights[0]! + second.weights[1]!).toBeGreaterThan(0.8);
    expect(rounded(second.context)).toEqual([0.54, -0.19, 0.05, 0.26]);
  });

  it('has one row of scores per decoder step', () => {
    expect(SAMPLE_SCORES).toHaveLength(4);
  });
});

describe('additiveScore', () => {
  it('computes v · tanh(W s + U h)', () => {
    expect(
      additiveScore(
        [1, 1],
        [
          [1, 0],
          [0, 1],
        ],
        [
          [0, 0],
          [0, 0],
        ],
        [0, 0],
        [1, 1],
      ),
    ).toBe(0);
    expect(additiveScore([2], [[1]], [[1]], [0.5], [0.5])).toBeCloseTo(2 * Math.tanh(1));
  });
});

describe('weights', () => {
  it('counts 16 weights for 4 words in and 4 out', () => {
    expect(weightCount(4, 4)).toBe(16);
  });

  it('keeps every row of the reordering example adding up to 1', () => {
    REORDER_EXAMPLE.weights.forEach((row) =>
      expect(row.reduce((sum, value) => sum + value, 0)).toBeCloseTo(1),
    );
  });
});
