import { describe, expect, it } from 'vitest';
import {
  absoluteError,
  averageLoss,
  binaryCrossEntropy,
  categoricalCrossEntropy,
  huberLoss,
  softmax,
  squaredError,
} from '../src/lib/loss-functions';

describe('regression losses', () => {
  it('gives the cost of the four students in the notes', () => {
    const rows = [
      [6.3, 6.1],
      [4.1, 4.0],
      [3.5, 3.7],
      [7.2, 7.0],
    ];
    const cost = averageLoss(rows.map(([actual, predicted]) => squaredError(actual!, predicted!)));
    expect(cost).toBeCloseTo(0.0325);
  });

  it('magnifies big errors when squaring, but not with absolute error', () => {
    expect([1, 2, 4].map((error) => squaredError(error, 0))).toEqual([1, 4, 16]);
    expect(absoluteError(50, 8)).toBe(42);
  });

  it('acts like squared error for small errors and absolute error for big ones', () => {
    expect(huberLoss(0.5, 0, 1)).toBeCloseTo(0.125);
    expect(huberLoss(3, 0, 1)).toBeCloseTo(2.5);
  });
});

describe('cross-entropy', () => {
  it('matches the examples in the notes, using the natural log', () => {
    expect(binaryCrossEntropy(1, 0.73)).toBeCloseTo(0.31, 2);
    expect(binaryCrossEntropy(0, 0.25)).toBeCloseTo(0.29, 2);
    expect(categoricalCrossEntropy([1, 0, 0], [0.2, 0.3, 0.5])).toBeCloseTo(1.61, 2);
  });

  it('makes softmax outputs that add up to 1', () => {
    const probabilities = softmax([2, 1, 0.1]);
    expect(probabilities.reduce((sum, p) => sum + p, 0)).toBeCloseTo(1);
    expect(probabilities[0]).toBeGreaterThan(probabilities[1]!);
  });
});
