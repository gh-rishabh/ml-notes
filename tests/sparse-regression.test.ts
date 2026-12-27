import { describe, expect, it } from 'vitest';
import {
  makeSparseSample,
  runSparseOptimizer,
  sparseBestFit,
  sparseGradient,
  sparseLoss,
} from '../src/lib/sparse-regression';

const data = makeSparseSample();

describe('the sparse sample', () => {
  it('has x = 1 in 10 of 100 rows, and a best fit close to y = 3x + 1', () => {
    expect(data.x.filter((value) => value === 1)).toHaveLength(10);
    const [w, b] = sparseBestFit(data);
    expect(w).toBeCloseTo(3, 1);
    expect(b).toBeCloseTo(1, 1);
    expect(sparseGradient(data, w, b).every((slope) => Math.abs(slope) < 1e-9)).toBe(true);
  });

  it('gives w a much smaller gradient than b, because most rows have x = 0', () => {
    const [slopeW, slopeB] = sparseGradient(data, -2, -2);
    expect(slopeW).toBeCloseTo(-1.6, 1);
    expect(slopeB).toBeCloseTo(-6.97, 1);
  });

  it('matches a numerical slope', () => {
    const step = 1e-6;
    const [slopeW] = sparseGradient(data, 0.5, 0.2);
    expect(
      (sparseLoss(data, 0.5 + step, 0.2) - sparseLoss(data, 0.5 - step, 0.2)) / (2 * step),
    ).toBeCloseTo(slopeW, 5);
  });
});

describe('optimizers on it', () => {
  it('AdaGrad moves w and b by the same amount, η, on its first step', () => {
    const [, first] = runSparseOptimizer(data, 'adagrad', 1).points;
    expect(first![0]).toBeCloseTo(-1);
    expect(first![1]).toBeCloseTo(-1);
  });

  it('gives w a learning rate over 4 times bigger than b', () => {
    const [rateW, rateB] = runSparseOptimizer(data, 'adagrad', 1).rates[0]!;
    expect(rateW / rateB).toBeGreaterThan(4);
  });

  it('settles in these steps', () => {
    expect(runSparseOptimizer(data, 'descent', 0.5).settledAt).toBe(42);
    expect(runSparseOptimizer(data, 'descent', 0.9).settledAt).toBe(23);
    expect(runSparseOptimizer(data, 'momentum', 0.5).settledAt).toBe(76);
    expect(runSparseOptimizer(data, 'adagrad', 1).settledAt).toBe(51);
    expect(runSparseOptimizer(data, 'adagrad', 2).settledAt).toBe(17);
  });

  it('stalls with a small η, because its learning rates only shrink', () => {
    const run = runSparseOptimizer(data, 'adagrad', 0.1, 500);
    expect(run.settledAt).toBe(0);
    expect(run.distance).toBeGreaterThan(1.7);
    expect(run.rates.at(-1)![0]).toBeLessThan(run.rates[0]![0] / 5);
  });
});

describe('RMSProp on it', () => {
  it('reaches the best fit where AdaGrad, with the same η, slows to a crawl', () => {
    const adagrad = runSparseOptimizer(data, 'adagrad', 0.1, 200);
    const rmsprop = runSparseOptimizer(data, 'rmsprop', 0.1, 200, 0.9);
    expect(adagrad.settledAt).toBe(0);
    expect(adagrad.distance).toBeCloseTo(2.82, 2);
    expect(rmsprop.settledAt).toBe(153);
  });

  it('keeps its learning rate useful, while AdaGrad’s only falls', () => {
    const adagrad = runSparseOptimizer(data, 'adagrad', 0.1, 200);
    const rmsprop = runSparseOptimizer(data, 'rmsprop', 0.1, 200, 0.9);
    expect(adagrad.rates.at(-1)![0]).toBeLessThan(adagrad.rates[0]![0] / 5);
    expect(rmsprop.rates.at(-1)![0]).toBeGreaterThan(rmsprop.rates[0]![0]);
  });

  it('jitters around the best fit when η is too big', () => {
    const run = runSparseOptimizer(data, 'rmsprop', 0.3, 200, 0.9);
    expect(run.settledAt).toBe(0);
    expect(run.distance).toBeLessThan(0.3);
    expect(run.distance).toBeGreaterThan(0.1);
  });
});

describe('Adam on it', () => {
  it('settles where RMSProp, with the same η = 0.3, keeps jittering', () => {
    const adam = runSparseOptimizer(data, 'adam', 0.3, 200);
    const rmsprop = runSparseOptimizer(data, 'rmsprop', 0.3, 200, 0.9);
    const momentum = runSparseOptimizer(data, 'momentum', 0.5, 200);
    expect(adam.settledAt).toBe(66);
    expect(rmsprop.settledAt).toBe(0);
    expect(momentum.settledAt).toBe(76);
  });

  it('moves each weight by exactly η on its first step, thanks to bias correction', () => {
    const [, first] = runSparseOptimizer(data, 'adam', 0.1, 5).points;
    expect(first![0]).toBeCloseTo(-1.9, 6);
    expect(first![1]).toBeCloseTo(-1.9, 6);
  });

  it('takes a first step over 3 times too big without bias correction', () => {
    const [, first] = runSparseOptimizer(data, 'adam', 0.1, 5, 0.9, {
      biasCorrection: false,
    }).points;
    expect((first![0] + 2) / 0.1).toBeCloseTo(Math.sqrt(10), 2);
  });
});
