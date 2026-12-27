import { describe, expect, it } from 'vitest';
import {
  LOSS_SURFACES,
  distanceFromCentre,
  runGradientDescent,
  stepsNearSaddle,
  zigZagCount,
} from '../src/lib/loss-surfaces';

const { bowl, valleys, saddle } = LOSS_SURFACES;

describe('the stretched bowl: one learning rate for both weights', () => {
  it('crawls along the flat direction with a small rate', () => {
    const run = runGradientDescent(bowl, bowl.start, 0.01);
    expect(distanceFromCentre(run.points.at(-1)!)).toBeGreaterThan(2);
  });

  it('zig-zags across the steep direction with the largest safe rate, and still is not at the bottom', () => {
    const run = runGradientDescent(bowl, bowl.start, 0.19);
    expect(zigZagCount(run.points)).toBeGreaterThan(50);
    expect(distanceFromCentre(run.points.at(-1)!)).toBeGreaterThan(0.3);
  });

  it('blows up with a rate just above 2 ÷ 10', () => {
    expect(runGradientDescent(bowl, bowl.start, 0.21).blewUp).toBe(true);
  });
});

describe('two valleys', () => {
  it('gets stuck in the shallow right valley, far above the deeper left one', () => {
    const right = runGradientDescent(valleys, valleys.start, 0.05);
    const left = runGradientDescent(valleys, [-2.7, 1.6], 0.05);
    expect(right.points.at(-1)![0]).toBeGreaterThan(0);
    expect(right.losses.at(-1)!).toBeCloseTo(2.83, 2);
    expect(left.losses.at(-1)!).toBeCloseTo(0.04, 2);
  });
});

describe('the saddle point', () => {
  it('stalls near the flat middle before sliding off into a valley', () => {
    const run = runGradientDescent(saddle, saddle.start, 0.1);
    expect(stepsNearSaddle(run.losses)).toBeGreaterThan(20);
    expect(run.losses.at(-1)!).toBeLessThan(0.01);
  });

  it('is still stuck after 100 steps with a small rate', () => {
    const run = runGradientDescent(saddle, saddle.start, 0.01);
    expect(run.losses.at(-1)!).toBeGreaterThan(1);
  });
});
