import { describe, expect, it } from 'vitest';
import { stepFunction, weightedSum } from '../src/lib/perceptron-math';

describe('perceptron', () => {
  it('matches the solved example in the notes', () => {
    const z = weightedSum([100, 5.1], [1, 2], 3);
    expect(z).toBeCloseTo(113.2);
    expect(stepFunction(z)).toBe(1);
  });

  it('gives 0 when z is negative, and 1 when z is exactly 0', () => {
    expect(stepFunction(-0.1)).toBe(0);
    expect(stepFunction(0)).toBe(1);
  });

  it('needs one weight for each input', () => {
    expect(() => weightedSum([1, 2], [1], 0)).toThrow();
  });
});
