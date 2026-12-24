import { describe, expect, it } from 'vitest';
import {
  gradientDescentPath,
  gradients,
  squaredLoss,
  startingParameters,
  train,
  type Parameters,
} from '../src/lib/backpropagation';

const rows = [
  { x1: 8, x2: 8, y: 4 },
  { x1: 7, x2: 9, y: 5 },
  { x1: 6, x2: 10, y: 6 },
  { x1: 5, x2: 5, y: 3 },
];

describe('backpropagation', () => {
  it('gives the loss of 225 from the notes when y = 3 and ŷ = 18', () => {
    const p = { ...startingParameters(0, 0), b2_1: 18 };
    expect(squaredLoss(p, { x1: 0, x2: 0, y: 3 })).toBe(225);
  });

  it('matches a numerical slope for all 9 derivatives', () => {
    const p: Parameters = {
      ...startingParameters(),
      w1_12: 0.3,
      b1_1: 0.2,
      w2_21: -0.4,
      b2_1: 0.5,
    };
    const row = rows[1]!;
    const slopes = gradients(p, row);
    const tiny = 1e-6;
    for (const name of Object.keys(p) as (keyof Parameters)[]) {
      const up = squaredLoss({ ...p, [name]: p[name] + tiny }, row);
      const down = squaredLoss({ ...p, [name]: p[name] - tiny }, row);
      expect(slopes[name]).toBeCloseTo((up - down) / (2 * tiny), 4);
    }
  });

  it('brings the average loss down over the epochs', () => {
    const { averageLosses } = train(rows, 10, 0.001);
    expect(averageLosses.at(-1)!).toBeLessThan(averageLosses[0]! / 10);
  });

  it('walks to the minimum with a small learning rate and runs away with a big one', () => {
    expect(Math.abs(gradientDescentPath(-5, 0.1, 30).at(-1)!)).toBeLessThan(0.01);
    expect(Math.abs(gradientDescentPath(-5, 1.1, 10).at(-1)!)).toBeGreaterThan(5);
  });
});
