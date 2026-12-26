import { describe, expect, it } from 'vitest';
import {
  BOWLS,
  descendBowl,
  mean,
  minMaxScale,
  SAMPLE_PEOPLE,
  standardDeviation,
  standardise,
  stepsToReach,
} from '../src/lib/feature-scaling';

describe('standardisation', () => {
  const scaled = standardise(SAMPLE_PEOPLE.salaries);

  it('gives a mean of 0 and a spread of 1', () => {
    expect(mean(scaled)).toBeCloseTo(0);
    expect(standardDeviation(scaled)).toBeCloseTo(1);
  });

  it('is not limited to −1 to +1', () => {
    expect(Math.max(...scaled)).toBeGreaterThan(1);
    expect(Math.min(...scaled)).toBeLessThan(-1);
  });
});

describe('min-max scaling', () => {
  it('puts every value between 0 and 1', () => {
    const scaled = minMaxScale(SAMPLE_PEOPLE.ages);
    expect(Math.min(...scaled)).toBe(0);
    expect(Math.max(...scaled)).toBe(1);
    expect(minMaxScale([0, 5, 10])).toEqual([0, 0.5, 1]);
  });
});

describe('gradient descent on the loss bowl', () => {
  it('unscaled: still far from the minimum after 25 steps', () => {
    const path = descendBowl(BOWLS.unscaled.stretch, BOWLS.unscaled.learningRate, 25);
    expect(stepsToReach(path)).toBeNull();
    expect(path.at(-1)!.w1).toBeLessThan(2.7);
  });

  it('unscaled: the narrow direction zig-zags from side to side', () => {
    const path = descendBowl(BOWLS.unscaled.stretch, BOWLS.unscaled.learningRate, 4);
    const sides = path.map((point) => Math.sign(point.w2 - 2));
    expect(sides).toEqual([1, -1, 1, -1, 1]);
  });

  it('scaled: reaches the minimum in 4 steps', () => {
    const path = descendBowl(BOWLS.scaled.stretch, BOWLS.scaled.learningRate, 25);
    expect(stepsToReach(path)).toBe(4);
  });
});
