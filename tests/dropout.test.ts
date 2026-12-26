import { describe, expect, it } from 'vitest';
import { createRandom } from '../src/lib/ensembles';
import {
  dropoutMask,
  invertedDropoutScale,
  makeDropoutSample,
  subNetworkCount,
  testTimeWeight,
  trainWithDropout,
} from '../src/lib/dropout';

describe('the dropout mask', () => {
  it('switches off about the asked share of neurons', () => {
    const mask = dropoutMask(10000, 0.25, createRandom(3));
    const off = mask.filter(Boolean).length / mask.length;
    expect(off).toBeGreaterThan(0.23);
    expect(off).toBeLessThan(0.27);
  });

  it('15 neurons that can switch off give 32,768 sub-networks', () => {
    expect(subNetworkCount(15)).toBe(32768);
  });
});

describe('test time', () => {
  it('scales a weight by the share of steps it was on', () => {
    expect(testTimeWeight(2, 0.25)).toBe(1.5);
  });

  it('inverted dropout gives the same average output during training', () => {
    const rate = 0.25;
    const random = createRandom(9);
    let total = 0;
    const steps = 20000;
    for (let step = 0; step < steps; step += 1)
      total += random() < rate ? 0 : invertedDropoutScale(rate);
    expect(total / steps).toBeCloseTo(1, 1);
  });
});

describe('training with dropout on the sample data', () => {
  const data = makeDropoutSample();
  const quick = { hidden: 16, steps: 400 };

  it('a high rate makes the training loss go up', () => {
    const none = trainWithDropout(data, 0, quick);
    const high = trainWithDropout(data, 0.8, quick);
    expect(high.trainLoss).toBeGreaterThan(none.trainLoss);
  });

  it('gives the same result every time', () => {
    expect(trainWithDropout(data, 0.5, quick).testLoss).toBe(
      trainWithDropout(data, 0.5, quick).testLoss,
    );
  });
});
