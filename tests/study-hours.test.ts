import { describe, expect, it } from 'vitest';
import { binaryCrossEntropy } from '../src/lib/loss-functions';
import {
  averageLogLoss,
  fitStraightLine,
  logLossCost,
  passProbability,
  squaredCost,
  STUDENTS,
} from '../src/lib/study-hours';

describe('a straight line on pass and fail', () => {
  const at = (line: { intercept: number; slope: number }, hours: number) =>
    line.intercept + line.slope * hours;

  it('goes outside 0 to 1', () => {
    const line = fitStraightLine(STUDENTS);
    expect(at(line, 0)).toBeCloseTo(-0.08, 2);
    expect(at(line, 12)).toBeCloseTo(1.33, 2);
  });

  it('fails the 5-hour student after one 20-hour student is added', () => {
    expect(at(fitStraightLine(STUDENTS), 5)).toBeCloseTo(0.504, 3);
    const line = fitStraightLine([...STUDENTS, { hours: 20, passed: 1 }]);
    expect(at(line, 5)).toBeCloseTo(0.499, 3);
  });
});

describe('the pass model', () => {
  it('gives the probabilities and losses in the notes', () => {
    const rows = STUDENTS.map(({ hours, passed }) => {
      const probability = passProbability(hours);
      return `${probability.toFixed(2)} ${binaryCrossEntropy(passed, probability).toFixed(2)}`;
    });
    expect(rows).toEqual([
      '0.05 0.05',
      '0.15 0.16',
      '0.35 0.44',
      '0.63 0.46',
      '0.85 0.17',
      '0.95 0.06',
      '1.00 0.00',
    ]);
    expect(averageLogLoss()).toBeCloseTo(0.19, 2);
  });
});

describe('cost shapes', () => {
  const slopes = Array.from({ length: 1001 }, (_, index) => -5 + index * 0.01);
  const countValleys = (cost: (slope: number) => number) => {
    const values = slopes.map(cost);
    return values.filter((v, i) => i > 0 && v < values[i - 1]! && v < (values[i + 1] ?? -1)).length;
  };

  it('has three valleys with MSE and one with log loss', () => {
    expect(countValleys(squaredCost)).toBe(3);
    expect(countValleys(logLossCost)).toBe(1);
  });
});
