import { describe, expect, it } from 'vitest';
import { costGradient, costOfSlope, takeDescentStep } from '../src/lib/cost-function';

describe('cost function', () => {
  it('matches the lecture table', () => {
    expect(costOfSlope(0)).toBeCloseTo(2.33, 2);
    expect(costOfSlope(0.5)).toBeCloseTo(0.58, 2);
    expect(costOfSlope(1)).toBe(0);
  });
});

describe('gradient descent', () => {
  it('takes the steps shown in the notes, with a learning rate of 0.1', () => {
    expect(costGradient(0)).toBeCloseTo(-4.67, 2);
    const first = takeDescentStep(0, 0.1);
    const second = takeDescentStep(first, 0.1);
    const third = takeDescentStep(second, 0.1);
    expect([first, second, third].map((slope) => slope.toFixed(2))).toEqual([
      '0.47',
      '0.72',
      '0.85',
    ]);
    expect([first, second, third].map((slope) => costOfSlope(slope).toFixed(2))).toEqual([
      '0.66',
      '0.19',
      '0.05',
    ]);
  });

  it('moves down when the slope is positive', () => {
    expect(costGradient(2)).toBeGreaterThan(0);
    expect(takeDescentStep(2, 0.1)).toBeLessThan(2);
  });

  it('moves away from the minimum when the learning rate is too big', () => {
    expect(costOfSlope(takeDescentStep(0, 0.5))).toBeGreaterThan(costOfSlope(0));
  });
});
