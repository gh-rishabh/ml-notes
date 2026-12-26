import { describe, expect, it } from 'vitest';
import { makeNoisyCurveSample, trainSmallNetwork } from '../src/lib/small-network';

const curve = makeNoisyCurveSample();
const settings = { hidden: 32, steps: 2000 };

describe('activation on the curved sample', () => {
  it('with no activation the network can only fit a straight line', () => {
    const linear = trainSmallNetwork(curve, { ...settings, activation: 'linear' });
    const slopes = [-0.8, -0.2, 0.4].map((x) => linear.predict(x + 0.1) - linear.predict(x));
    for (const slope of slopes) expect(slope).toBeCloseTo(slopes[0]!, 6);
  }, 30000);

  it('with ReLU it fits the curve far better', () => {
    const linear = trainSmallNetwork(curve, { ...settings, activation: 'linear' });
    const relu = trainSmallNetwork(curve, settings);
    expect(relu.testLoss).toBeLessThan(linear.testLoss / 5);
  }, 30000);
});

describe('dying ReLU', () => {
  it('a higher learning rate kills more neurons', () => {
    const dead = (learningRate: number) => {
      const { first, second } = trainSmallNetwork(curve, { ...settings, learningRate }).deadNeurons;
      return [...first, ...second].filter(Boolean).length;
    };
    const low = dead(0.001);
    const high = dead(0.1);
    expect(high).toBeGreaterThan(low * 3);
    expect(dead(0.3)).toBeGreaterThan(56);
  }, 60000);
});
