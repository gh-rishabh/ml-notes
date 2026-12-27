import { describe, expect, it } from 'vitest';
import {
  batchNormParameterCount,
  makeCirclesSample,
  normaliseBatch,
  runningAverages,
  trainCircleClassifier,
} from '../src/lib/batch-normalisation';

describe('normaliseBatch', () => {
  const batch = normaliseBatch([12, 15, 9, 20], 2, 1);

  it('finds the batch mean and variance', () => {
    expect(batch.mean).toBe(14);
    expect(batch.variance).toBe(16.5);
    expect(batch.centred).toEqual([-2, 1, -5, 6]);
  });

  it('gives mean 0 and spread close to 1 before γ and β', () => {
    const mean = batch.normalised.reduce((sum, value) => sum + value, 0) / 4;
    const variance = batch.normalised.reduce((sum, value) => sum + value ** 2, 0) / 4;
    expect(mean).toBeCloseTo(0, 10);
    expect(variance).toBeCloseTo(1, 3);
  });

  it('scales by γ, then shifts by β', () => {
    batch.output.forEach((value, index) =>
      expect(value).toBeCloseTo(2 * batch.normalised[index]! + 1, 10),
    );
  });

  it('can undo itself with γ = σ and β = μ', () => {
    const undone = normaliseBatch([12, 15, 9, 20], Math.sqrt(16.5 + 0.001), 14);
    undone.output.forEach((value, index) => expect(value).toBeCloseTo([12, 15, 9, 20][index]!, 10));
  });
});

describe('running averages and parameters', () => {
  it('moves a little towards each new value', () => {
    const [first, second] = runningAverages([10, 10], 0.9);
    expect(first).toBeCloseTo(1);
    expect(second).toBeCloseTo(1.9);
  });

  it('counts 4 parameters per neuron, half of them learned', () => {
    expect(batchNormParameterCount(3)).toEqual({ trainable: 6, nonTrainable: 6, total: 12 });
  });
});

describe('training on two circles', () => {
  const data = makeCirclesSample();
  const firstEpochAt = (accuracies: number[], target: number) =>
    accuracies.findIndex((value) => value >= target) + 1;

  it('reaches 95% test accuracy in far fewer epochs with batch normalisation', () => {
    const plain = trainCircleClassifier(data, { batchNorm: false, learningRate: 0.1 });
    const normalised = trainCircleClassifier(data, { batchNorm: true, learningRate: 0.1 });
    expect(firstEpochAt(normalised.testAccuracy, 0.95)).toBeLessThan(10);
    expect(firstEpochAt(plain.testAccuracy, 0.95)).toBeGreaterThan(25);
    expect(normalised.parameters).toEqual({ trainable: 137, nonTrainable: 32 });
  }, 30000);

  it('lets a second-layer neuron’s inputs drift during training, and the running mean follows', () => {
    const { batchMeans, runningMeans } = trainCircleClassifier(data, {
      batchNorm: true,
      learningRate: 0.1,
    });
    expect(batchMeans.at(-1)! - batchMeans[0]!).toBeGreaterThan(0.2);
    expect(runningMeans[0]!).toBeLessThan(0.05);
    expect(Math.abs(runningMeans.at(-1)! - batchMeans.at(-1)!)).toBeLessThan(0.1);
  }, 30000);
});
