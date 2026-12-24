import { describe, expect, it } from 'vitest';
import {
  evaluatePolynomial,
  fitPolynomial,
  PARABOLA_POINTS,
  polynomialErrors,
  polynomialSquaredError,
  TEST_POINTS,
  TRAINING_POINTS,
} from '../src/lib/polynomial-fit';
import { rootMeanSquaredError } from '../src/lib/regression-metrics';

const errorsByDegree = Array.from({ length: 9 }, (_, index) => {
  const coefficients = fitPolynomial(TRAINING_POINTS, index + 1);
  return {
    training: rootMeanSquaredError(polynomialErrors(coefficients, TRAINING_POINTS)),
    test: rootMeanSquaredError(polynomialErrors(coefficients, TEST_POINTS)),
  };
});

describe('polynomial fit', () => {
  it('finds the exact curve when the points sit on one', () => {
    const points = [-1, -0.5, 0, 0.5, 1].map((x) => ({ x, y: 2 - x + 3 * x ** 2 }));
    const coefficients = fitPolynomial(points, 2);
    [2, -1, 3].forEach((value, index) => expect(coefficients[index]).toBeCloseTo(value));
    expect(evaluatePolynomial(coefficients, 2)).toBeCloseTo(12);
  });

  it('fits the parabola in the polynomial regression note, where a line does badly', () => {
    const line = fitPolynomial(PARABOLA_POINTS, 1);
    [-2, 2].forEach((value, index) => expect(line[index]).toBeCloseTo(value));
    expect(polynomialSquaredError(line, PARABOLA_POINTS)).toBeCloseTo(84);
    const curve = fitPolynomial(PARABOLA_POINTS, 2);
    [10, -6, 1].forEach((value, index) => expect(curve[index]).toBeCloseTo(value));
    expect(polynomialSquaredError(curve, PARABOLA_POINTS)).toBeCloseTo(0);
  });

  it('gives the errors shown in the notes', () => {
    const show = ({ training, test }: { training: number; test: number }) =>
      `${training.toFixed(1)} ${test.toFixed(1)}`;
    expect(show(errorsByDegree[0]!)).toBe('2.2 1.9');
    expect(show(errorsByDegree[2]!)).toBe('0.9 0.8');
    expect(show(errorsByDegree[8]!)).toBe('0.0 2.0');
  });

  it('always lowers the training error, but the test error is lowest at degree 3', () => {
    for (let index = 1; index < 9; index += 1) {
      expect(errorsByDegree[index]!.training).toBeLessThanOrEqual(
        errorsByDegree[index - 1]!.training + 1e-9,
      );
    }
    const tests = errorsByDegree.map(({ test }) => test);
    expect(tests.indexOf(Math.min(...tests))).toBe(2);
  });
});
