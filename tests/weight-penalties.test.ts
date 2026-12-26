import { describe, expect, it } from 'vitest';
import { makeNoisyLineSample, trainSmallNetwork } from '../src/lib/small-network';
import {
  l1Penalty,
  l2Penalty,
  shareBelow,
  shrinkWithL1,
  shrinkWithL2,
} from '../src/lib/weight-penalties';

describe('penalties', () => {
  it('L2 adds λ × Σw², L1 adds λ × Σ|w|', () => {
    expect(l2Penalty([1, -2, 3], 0.1)).toBeCloseTo(1.4);
    expect(l1Penalty([1, -2, 3], 0.1)).toBeCloseTo(0.6);
  });
});

describe('shrinking a weight with the penalty alone', () => {
  it('L2 multiplies by (1 − ηλ) and never reaches 0', () => {
    const path = shrinkWithL2(1.5, 0.1, 0.5, 60);
    expect(path[1]).toBeCloseTo(1.425);
    expect(path.at(-1)).toBeGreaterThan(0);
    expect(path.at(-1)).toBeLessThan(0.1);
  });

  it('L1 subtracts ηλ and reaches exactly 0 at step 30', () => {
    const path = shrinkWithL1(1.5, 0.1, 0.5, 60);
    expect(path.indexOf(0)).toBe(30);
    expect(path.at(-1)).toBe(0);
  });
});

describe('the real experiment on the noisy line', () => {
  const data = makeNoisyLineSample();

  it('more L2 means smaller weights, until too much flattens the fit', () => {
    const none = trainSmallNetwork(data);
    const some = trainSmallNetwork(data, { l2: 0.03 });
    const tooMuch = trainSmallNetwork(data, { l2: 0.1 });
    const largest = (weights: number[]) => Math.max(...weights.map(Math.abs));
    expect(largest(some.weights)).toBeLessThan(largest(none.weights) / 4);
    expect(some.testLoss).toBeLessThan(none.testLoss);
    expect(tooMuch.testLoss).toBeGreaterThan(none.testLoss);
    expect(largest(tooMuch.weights)).toBeLessThan(0.05);
  }, 60000);

  it('L1 pushes about half the weights below 0.001, but none to exactly 0', () => {
    const network = trainSmallNetwork(data, { l1: 0.003 });
    expect(shareBelow(network.weights, 0.001)).toBeGreaterThan(0.4);
    expect(network.weights.filter((weight) => weight === 0)).toHaveLength(0);
    expect(shareBelow(trainSmallNetwork(data).weights, 0.001)).toBeLessThan(0.01);
  }, 60000);
});
