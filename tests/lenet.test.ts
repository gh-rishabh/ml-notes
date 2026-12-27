import { describe, expect, it } from 'vitest';
import { LENET, denseParameterCount, totalParameters } from '../src/lib/lenet';

describe('LeNet-5', () => {
  it('has the usual shapes', () => {
    expect(LENET.map((step) => step.shape.join('×'))).toEqual([
      '32×32×1',
      '28×28×6',
      '14×14×6',
      '10×10×16',
      '5×5×16',
      '400',
      '120',
      '84',
      '10',
    ]);
  });

  it('has 61,706 parameters, 78% of them in the first dense layer', () => {
    expect(LENET.map((step) => step.parameters)).toEqual([
      0, 156, 0, 2416, 0, 0, 48120, 10164, 850,
    ]);
    expect(totalParameters(LENET)).toBe(61706);
    expect(Math.round((48120 / 61706) * 100)).toBe(78);
  });

  it('counts dense weights and biases', () => {
    expect(denseParameterCount(400, 120)).toBe(48120);
  });

  it('has 5 layers with weights: 2 convolution and 3 dense', () => {
    expect(LENET.filter((step) => step.parameters > 0).length).toBe(5);
  });
});
