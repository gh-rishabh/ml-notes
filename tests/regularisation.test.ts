import { describe, expect, it } from 'vitest';
import {
  fitRidgePolynomial,
  polynomialErrors,
  TEST_POINTS,
  TRAINING_POINTS,
} from '../src/lib/polynomial-fit';
import { rootMeanSquaredError } from '../src/lib/regression-metrics';
import { LECTURE_COEFFICIENTS, shrinkWithLasso, shrinkWithRidge } from '../src/lib/regularisation';

describe('ridge on the degree 9 curve', () => {
  const summary = (penalty: number) => {
    const coefficients = fitRidgePolynomial(TRAINING_POINTS, 9, penalty);
    const error = (points: typeof TRAINING_POINTS) =>
      rootMeanSquaredError(polynomialErrors(coefficients, points)).toFixed(1);
    const biggest = Math.max(...coefficients.slice(1).map(Math.abs));
    return [Math.round(biggest), error(TRAINING_POINTS), error(TEST_POINTS)];
  };

  it('gives the values shown in the notes', () => {
    expect(summary(0)).toEqual([512, '0.0', '2.0']);
    expect(summary(0.001)).toEqual([15, '0.7', '0.9']);
    expect(summary(1)).toEqual([1, '2.3', '2.2']);
  });
});

describe('shrinking one coefficient', () => {
  // A plain search checks the short formulas against the cost they come from.
  const search = (cost: (theta: number) => number) =>
    Array.from({ length: 10001 }, (_, i) => i / 10000).reduce((best, theta) =>
      cost(theta) < cost(best) ? theta : best,
    );

  it('finds the lowest cost for ridge and lasso', () => {
    for (const start of LECTURE_COEFFICIENTS) {
      expect(shrinkWithRidge(start, 0.3)).toBeCloseTo(
        search((t) => (t - start) ** 2 + 0.3 * t ** 2),
        3,
      );
      expect(shrinkWithLasso(start, 0.3)).toBeCloseTo(
        search((t) => (t - start) ** 2 + 0.3 * Math.abs(t)),
        3,
      );
    }
  });

  it('lets only lasso reach exactly 0', () => {
    expect(shrinkWithLasso(0.12, 0.3)).toBe(0);
    expect(shrinkWithRidge(0.12, 1.5)).toBeGreaterThan(0);
  });
});
