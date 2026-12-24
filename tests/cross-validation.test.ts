import { describe, expect, it } from 'vitest';
import {
  averageScore,
  crossValidateDegree,
  foldSizes,
  splitIntoFolds,
} from '../src/lib/cross-validation';
import { TRAINING_POINTS } from '../src/lib/polynomial-fit';

describe('cross-validation', () => {
  it('gives the fold sizes in the notes', () => {
    expect(foldSizes(500, 5)).toEqual({ train: 400, validate: 100 });
    expect(averageScore([85, 92, 78, 88, 87])).toBe(86);
  });

  it('uses every point for validation exactly once', () => {
    const used = splitIntoFolds(TRAINING_POINTS, 5).flat();
    expect(used).toHaveLength(TRAINING_POINTS.length);
    expect(new Set(used).size).toBe(TRAINING_POINTS.length);
  });

  it('gives the average errors in the notes and picks degree 3', () => {
    const averages = [1, 2, 3, 4, 5, 6].map((degree) => averageScore(crossValidateDegree(degree)));
    expect(averages.map((value) => value.toFixed(1))).toEqual([
      '2.9',
      '3.5',
      '1.7',
      '2.9',
      '3.1',
      '5.9',
    ]);
    expect(averages.indexOf(Math.min(...averages))).toBe(2);
  });
});
