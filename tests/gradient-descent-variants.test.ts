import { describe, expect, it } from 'vitest';
import {
  batchSizes,
  bestFit,
  gradientDescentType,
  lossContour,
  makeSampleRows,
  meanSquaredError,
  train,
  updatesPerEpoch,
} from '../src/lib/gradient-descent-variants';

const rows = makeSampleRows();

describe('counting updates', () => {
  it('10 epochs of 50 rows: batch makes 10 updates, stochastic 500', () => {
    expect(10 * updatesPerEpoch(50, 50)).toBe(10);
    expect(10 * updatesPerEpoch(50, 1)).toBe(500);
  });

  it('400 rows in batches of 150 gives 150, 150 and 100', () => {
    expect(batchSizes(400, 150)).toEqual([150, 150, 100]);
    expect(batchSizes(400, 32)).toHaveLength(13);
  });

  it('names the type from the batch size', () => {
    expect(gradientDescentType(400, 400)).toBe('batch');
    expect(gradientDescentType(400, 1)).toBe('stochastic');
    expect(gradientDescentType(400, 32)).toBe('mini-batch');
  });
});

describe('training on the sample rows', () => {
  const best = bestFit(rows);
  const lowest = meanSquaredError(rows, best.w, best.b);

  it('the best line is close to y = 3x + 2', () => {
    expect(best.w).toBeCloseTo(3, 0);
    expect(best.b).toBeCloseTo(2, 0);
  });

  it('records one step per update', () => {
    expect(train(rows, 400, 20, 0.1)).toHaveLength(21);
    expect(train(rows, 1, 2, 0.1)).toHaveLength(801);
  });

  it('stochastic gets close in fewer epochs, batch is still far after 20', () => {
    const batch = train(rows, 400, 20, 0.1).at(-1)!;
    const stochastic = train(rows, 1, 1, 0.1).at(-1)!;
    expect(stochastic.loss).toBeLessThan(lowest + 0.1);
    expect(batch.loss).toBeGreaterThan(lowest + 0.05);
  });

  it('batch loss never goes up, stochastic loss does', () => {
    const rises = (steps: { loss: number }[]) =>
      steps.slice(1).filter((step, index) => step.loss > steps[index]!.loss).length;
    expect(rises(train(rows, 400, 20, 0.1))).toBe(0);
    expect(rises(train(rows, 1, 1, 0.1))).toBeGreaterThan(50);
  });

  it('contour points sit at the asked loss', () => {
    for (const point of lossContour(rows, 0.5, 12)) {
      expect(meanSquaredError(rows, point.w, point.b) - lowest).toBeCloseTo(0.5, 6);
    }
  });
});
