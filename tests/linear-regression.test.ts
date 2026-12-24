import { describe, expect, it } from 'vitest';
import {
  findBestFitLine,
  predictHeight,
  SAMPLE_PEOPLE,
  totalSquaredError,
} from '../src/lib/linear-regression';

describe('simple linear regression', () => {
  const best = findBestFitLine(SAMPLE_PEOPLE);

  it('finds the best line shown in the notes', () => {
    expect(best.intercept).toBeCloseTo(110);
    expect(best.slope).toBeCloseTo(0.8);
    expect(totalSquaredError(best, SAMPLE_PEOPLE)).toBeCloseTo(224);
  });

  it('gives the predictions and errors in the notes', () => {
    expect(predictHeight(best, 70)).toBeCloseTo(166);
    const errors = SAMPLE_PEOPLE.map((p) => p.height - predictHeight(best, p.weight));
    [4, -8, 8, -8, 4].forEach((error, index) => expect(errors[index]).toBeCloseTo(error));
  });

  it('always passes through the average point', () => {
    const moved = SAMPLE_PEOPLE.map((p) => (p.weight === 85 ? { ...p, height: 197 } : p));
    expect(predictHeight(findBestFitLine(moved), 65)).toBeCloseTo(165);
  });

  it('has a bigger error for any other line', () => {
    for (const [intercept, slope] of [
      [111, 0.8],
      [109, 0.8],
      [110, 0.85],
      [110, 0.75],
    ]) {
      const line = { intercept: intercept!, slope: slope! };
      expect(totalSquaredError(line, SAMPLE_PEOPLE)).toBeGreaterThan(224);
    }
  });
});
