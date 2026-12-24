import { describe, expect, it } from 'vitest';
import { combineProbabilities, sigmoid } from '../src/lib/sigmoid';

describe('sigmoid', () => {
  it('gives 0.5 on the line and stays between 0 and 1', () => {
    expect(sigmoid(0)).toBe(0.5);
    expect(sigmoid(20)).toBeLessThanOrEqual(1);
    expect(sigmoid(-20)).toBeGreaterThanOrEqual(0);
  });

  it('matches the add-then-squash example in the notes', () => {
    expect(combineProbabilities([0.7, 0.8], [1, 1], 0)).toBeCloseTo(0.82, 2);
  });

  it('needs one weight for each probability', () => {
    expect(() => combineProbabilities([0.7, 0.8], [1], 0)).toThrow();
  });
});
