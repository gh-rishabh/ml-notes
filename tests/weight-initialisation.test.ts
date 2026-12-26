import { describe, expect, it } from 'vitest';
import { makeNoisyCurveSample, trainSmallNetwork } from '../src/lib/small-network';
import {
  heNormalStd,
  heUniformLimit,
  lecunNormalStd,
  signalSpread,
  xavierNormalStd,
  xavierUniformLimit,
} from '../src/lib/weight-initialisation';

describe('formulas', () => {
  it('match the definitions', () => {
    expect(heNormalStd(50)).toBeCloseTo(0.2);
    expect(lecunNormalStd(100)).toBeCloseTo(0.1);
    expect(xavierNormalStd(100, 100)).toBeCloseTo(0.1);
    expect(xavierNormalStd(300, 100)).toBeCloseTo(Math.sqrt(2 / 400));
  });

  it('uniform and normal versions give weights of the same spread', () => {
    // A uniform range from −a to +a has variance a² ÷ 3.
    expect(xavierUniformLimit(60, 40) ** 2 / 3).toBeCloseTo(xavierNormalStd(60, 40) ** 2);
    expect(heUniformLimit(80) ** 2 / 3).toBeCloseTo(heNormalStd(80) ** 2);
  });
});

describe('signal through 6 layers of 100', () => {
  it('small weights make it vanish', () => {
    expect(signalSpread('small', 'tanh').spreads.at(-1)).toBeLessThan(1e-4);
    expect(signalSpread('small', 'relu').spreads.at(-1)).toBeLessThan(1e-4);
  });

  it('large weights saturate tanh and blow up ReLU', () => {
    expect(signalSpread('large', 'tanh').saturated.at(-1)).toBeGreaterThan(0.6);
    expect(signalSpread('large', 'relu').spreads.at(-1)).toBeGreaterThan(1000);
  });

  it('He keeps ReLU steady, while Xavier lets it shrink', () => {
    for (const spread of signalSpread('he', 'relu').spreads) {
      expect(spread).toBeGreaterThan(0.5);
      expect(spread).toBeLessThan(1.5);
    }
    expect(signalSpread('xavier', 'relu').spreads.at(-1)).toBeLessThan(0.3);
  });

  it('Xavier keeps tanh in a healthy range', () => {
    const { spreads, saturated } = signalSpread('xavier', 'tanh');
    expect(spreads.at(-1)).toBeGreaterThan(0.2);
    expect(saturated.at(-1)).toBeLessThan(0.05);
  });
});

describe('zero and constant starting weights, on the curved sample', () => {
  const curve = makeNoisyCurveSample();
  const settings = { hidden: 32, steps: 2000 };

  it('all zeros: nothing learns, and the fit is flat', () => {
    const network = trainSmallNetwork(curve, { ...settings, startingWeights: 0 });
    expect(network.predict(-0.5)).toBeCloseTo(network.predict(0.5), 6);
  }, 30000);

  it('all 0.1: the neurons stay twins, so the weights from the input stay equal', () => {
    const network = trainSmallNetwork(curve, { ...settings, startingWeights: 0.1 });
    const firstLayer = network.weights.slice(0, 32);
    for (const weight of firstLayer) expect(weight).toBeCloseTo(firstLayer[0]!, 9);
    const random = trainSmallNetwork(curve, settings);
    expect(random.testLoss).toBeLessThan(network.testLoss / 5);
  }, 30000);
});
