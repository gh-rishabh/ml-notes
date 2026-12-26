import { describe, expect, it } from 'vitest';
import {
  formatGradient,
  gradientByLayer,
  reluSlope,
  sigmoidSlope,
  tanhSlope,
  updatedWeight,
} from '../src/lib/vanishing-gradient';

describe('activation slopes', () => {
  it('sigmoid slope is at most 0.25, at z = 0', () => {
    expect(sigmoidSlope(0)).toBeCloseTo(0.25);
    for (const z of [-6, -2, -0.5, 0.5, 2, 6]) expect(sigmoidSlope(z)).toBeLessThan(0.25);
  });

  it('tanh slope is at most 1, and both shrink for big inputs', () => {
    expect(tanhSlope(0)).toBeCloseTo(1);
    expect(tanhSlope(5)).toBeLessThan(0.001);
    expect(sigmoidSlope(8)).toBeLessThan(0.001);
  });

  it('ReLU slope is 0 or 1', () => {
    expect(reluSlope(-3)).toBe(0);
    expect(reluSlope(0)).toBe(0);
    expect(reluSlope(4)).toBe(1);
  });
});

describe('gradient on its way back', () => {
  it('shrinks with sigmoid: 0.25 per layer over 10 layers', () => {
    const gradients = gradientByLayer(0.25, 10);
    expect(gradients[9]).toBe(1);
    expect(gradients[0]).toBeCloseTo(0.25 ** 9);
    expect(formatGradient(gradients[0])).toBe('0.00000381');
  });

  it('stays the same with ReLU and explodes with factor 2', () => {
    expect(gradientByLayer(1, 6)).toEqual([1, 1, 1, 1, 1, 1]);
    expect(gradientByLayer(2, 10)[0]).toBe(512);
  });

  it('a tiny gradient barely moves the weight, a huge one throws it away', () => {
    expect(updatedWeight(0.5, 0.1, 0.25 ** 9)).toBeCloseTo(0.5, 6);
    expect(updatedWeight(1, 0.1, 1000)).toBe(-99);
  });
});
