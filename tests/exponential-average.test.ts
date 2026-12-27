import { describe, expect, it } from 'vitest';
import {
  averageWeights,
  effectiveWindow,
  exponentialAverage,
  makeTemperatureSample,
} from '../src/lib/exponential-average';

describe('exponentialAverage', () => {
  it('follows V_t = β V_(t−1) + (1 − β) θ_t from V_0 = 0', () => {
    const [first, second] = exponentialAverage([10, 20], 0.9);
    expect(first!.average).toBeCloseTo(1);
    expect(second!.average).toBeCloseTo(0.9 * 1 + 0.1 * 20);
  });

  it('is pulled towards 0 at first, and bias correction fixes it', () => {
    const [first] = exponentialAverage([30], 0.9);
    expect(first!.average).toBeCloseTo(3);
    expect(first!.corrected).toBeCloseTo(30);
  });

  it('is smoother with a higher β', () => {
    const temperatures = makeTemperatureSample();
    const wiggle = (beta: number) => {
      const averages = exponentialAverage(temperatures, beta).map((step) => step.corrected);
      return averages
        .slice(1)
        .reduce((sum, value, index) => sum + Math.abs(value - averages[index]!), 0);
    };
    expect(wiggle(0.9)).toBeLessThan(wiggle(0.5));
    expect(wiggle(0.5)).toBeLessThan(wiggle(0.1));
  });
});

describe('weights', () => {
  it('shrink by β for each step back, and add up to 1 − β^n', () => {
    const weights = averageWeights(0.9, 3);
    expect(weights[0]).toBeCloseTo(0.1);
    expect(weights[1]).toBeCloseTo(0.09);
    expect(weights[2]).toBeCloseTo(0.081);
    const total = averageWeights(0.9, 20).reduce((sum, weight) => sum + weight, 0);
    expect(total).toBeCloseTo(1 - 0.9 ** 20);
  });

  it('behave like the last 10 points at β = 0.9 and the last 2 at β = 0.5', () => {
    expect(effectiveWindow(0.9)).toBeCloseTo(10);
    expect(effectiveWindow(0.5)).toBeCloseTo(2);
  });
});
