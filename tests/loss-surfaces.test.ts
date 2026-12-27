import { describe, expect, it } from 'vitest';
import {
  LOSS_SURFACES,
  distanceFromCentre,
  settledNearCentre,
  zigZagWidthAfter,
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

describe('momentum', () => {
  it('is plain gradient descent when β = 0', () => {
    const plain = runGradientDescent(bowl, bowl.start, 0.05, 50);
    const zero = runGradientDescent(bowl, bowl.start, 0.05, 50, 0);
    expect(zero.points).toEqual(plain.points);
  });

  it('settles at the bottom of the stretched bowl, where plain gradient descent never gets', () => {
    const plain = runGradientDescent(bowl, bowl.start, 0.05, 150);
    const fast = runGradientDescent(bowl, bowl.start, 0.05, 150, 0.9);
    expect(settledNearCentre(plain.points)).toBe(0);
    expect(distanceFromCentre(plain.points.at(-1)!)).toBeGreaterThan(1.2);
    expect(settledNearCentre(fast.points)).toBe(65);
  });

  it('overshoots and keeps swinging when β is close to 1', () => {
    const run = runGradientDescent(bowl, bowl.start, 0.05, 150, 0.99);
    expect(distanceFromCentre(run.points.at(-1)!)).toBeGreaterThan(0.5);
  });

  it('can roll over the hump into the deeper valley, but only with enough speed', () => {
    const fast = runGradientDescent(valleys, valleys.start, 0.1, 150, 0.9);
    const slower = runGradientDescent(valleys, valleys.start, 0.1, 150, 0.8);
    expect(fast.points.at(-1)![0]).toBeLessThan(0);
    expect(fast.losses.at(-1)!).toBeCloseTo(0.04, 2);
    expect(slower.points.at(-1)![0]).toBeGreaterThan(0);
  });
});

describe('Nesterov momentum', () => {
  it('settles sooner and without the zig-zag at β = 0.9', () => {
    const momentum = runGradientDescent(bowl, bowl.start, 0.05, 150, 0.9);
    const nag = runGradientDescent(bowl, bowl.start, 0.05, 150, 0.9, true);
    expect(settledNearCentre(momentum.points)).toBe(65);
    expect(settledNearCentre(nag.points)).toBe(45);
    expect(zigZagWidthAfter(momentum.points)).toBeGreaterThan(0.4);
    expect(zigZagWidthAfter(nag.points)).toBeLessThan(0.01);
  });

  it('stops the zig-zag at β = 0.99, though neither settles in 150 steps', () => {
    const momentum = runGradientDescent(bowl, bowl.start, 0.05, 150, 0.99);
    const nag = runGradientDescent(bowl, bowl.start, 0.05, 150, 0.99, true);
    expect(settledNearCentre(momentum.points)).toBe(0);
    expect(settledNearCentre(nag.points)).toBe(0);
    expect(zigZagWidthAfter(momentum.points)).toBeGreaterThan(1);
    expect(zigZagWidthAfter(nag.points)).toBeLessThan(0.01);
  });

  it('brakes too much to climb out of the shallow valley', () => {
    const momentum = runGradientDescent(valleys, valleys.start, 0.1, 150, 0.9);
    const nag = runGradientDescent(valleys, valleys.start, 0.1, 150, 0.9, true);
    expect(momentum.points.at(-1)![0]).toBeLessThan(0);
    expect(nag.points.at(-1)![0]).toBeGreaterThan(0);
    expect(nag.losses.at(-1)!).toBeCloseTo(2.83, 2);
  });
});
