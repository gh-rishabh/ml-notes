import { describe, expect, it } from 'vitest';
import { gradients, startingParameters } from '../src/lib/backpropagation';
import {
  earlyStopping,
  outputNeurons,
  sampleLossCurves,
  warmupLearningRate,
} from '../src/lib/training-schedules';

describe('output layer size', () => {
  it('is 1 for regression and yes/no, and one per class otherwise', () => {
    expect(outputNeurons('regression')).toBe(1);
    expect(outputNeurons('binary')).toBe(1);
    expect(outputNeurons('multiclass', 10)).toBe(10);
  });
});

describe('learning-rate warm-up', () => {
  const settings = { peak: 0.01, warmupEpochs: 5, totalEpochs: 30 };

  it('starts small, reaches the peak after warm-up, then falls', () => {
    expect(warmupLearningRate(0, settings)).toBeCloseTo(0.0005);
    expect(warmupLearningRate(5, settings)).toBeCloseTo(0.01);
    expect(warmupLearningRate(30, settings)).toBeCloseTo(0.001);
    expect(warmupLearningRate(3, settings)).toBeLessThan(warmupLearningRate(4, settings));
    expect(warmupLearningRate(20, settings)).toBeLessThan(warmupLearningRate(10, settings));
  });
});

describe('early stopping', () => {
  it('stops after the loss fails to improve for the patience', () => {
    expect(earlyStopping([5, 4, 3, 3.5, 3.2, 3.1, 3.3], 3)).toEqual({ bestEpoch: 2, stopEpoch: 5 });
  });

  it('on the sample curves, stops a few epochs after the best validation loss', () => {
    const validation = sampleLossCurves(40).map((point) => point.validation);
    const { bestEpoch, stopEpoch } = earlyStopping(validation, 5);
    expect(stopEpoch - bestEpoch).toBe(5);
    expect(bestEpoch).toBeGreaterThan(5);
    expect(bestEpoch).toBeLessThan(25);
  });
});

describe('starting weights must be random', () => {
  it('with all weights equal, both hidden neurons get the same updates, so they stay twins', () => {
    const slopes = gradients(startingParameters(0.5, 0), { x1: 8, x2: 7, y: 4 });
    expect(slopes.w1_11).toBeCloseTo(slopes.w1_12);
    expect(slopes.w1_21).toBeCloseTo(slopes.w1_22);
  });
});
