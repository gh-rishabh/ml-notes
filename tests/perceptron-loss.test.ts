import { describe, expect, it } from 'vitest';
import { perceptronLoss, perceptronLossTerm } from '../src/lib/perceptron-loss';

describe('perceptron loss', () => {
  it('gives 0 for a point on the correct side', () => {
    expect(perceptronLossTerm(1, 2.5)).toBe(0);
    expect(perceptronLossTerm(-1, -3)).toBe(0);
  });

  it('grows with distance for a point on the wrong side', () => {
    expect(perceptronLossTerm(1, -2)).toBe(2);
    expect(perceptronLossTerm(-1, 30)).toBe(30);
    expect(perceptronLossTerm(1, -6)).toBeGreaterThan(perceptronLossTerm(1, -2));
  });

  it('averages over the rows', () => {
    const rows = [
      { label: 1 as const, z: 5 },
      { label: -1 as const, z: 30 },
      { label: 1 as const, z: -6 },
      { label: -1 as const, z: -1 },
    ];
    expect(perceptronLoss(rows)).toBe(9);
  });
});
