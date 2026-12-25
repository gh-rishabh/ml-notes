import { describe, expect, it } from 'vitest';
import { predictWithTree } from '../src/lib/decision-tree';
import {
  BAGGING_SEED,
  BOOSTING_RATE,
  createRandom,
  drawBootstrap,
  predictWithBagging,
  predictWithBoosting,
  trainBagging,
  trainBoosting,
  WAVE_TEST,
  WAVE_TRAINING,
} from '../src/lib/ensembles';
import { rootMeanSquaredError } from '../src/lib/regression-metrics';

const errorsOf = (predict: (x: number) => number) =>
  [WAVE_TRAINING, WAVE_TEST]
    .map((points) => rootMeanSquaredError(points.map(({ x, y }) => y - predict(x))).toFixed(1))
    .join(' ');

describe('bootstrap', () => {
  it('keeps the number of rows and leaves out about a third of them', () => {
    const rows = Array.from({ length: 1000 }, (_, index) => index);
    const sample = drawBootstrap(rows, createRandom(1));
    expect(sample).toHaveLength(1000);
    const missing = 1000 - new Set(sample).size;
    expect(missing).toBeGreaterThan(330);
    expect(missing).toBeLessThan(410);
  });
});

describe('bagging', () => {
  const trees = trainBagging(WAVE_TRAINING, 50, BAGGING_SEED);
  const errors = [1, 5, 50].map((count) =>
    errorsOf((x) => predictWithBagging(trees.slice(0, count), x)),
  );

  it('gives the errors in the notes, with a lower test error for more trees', () => {
    expect(errors).toEqual(['1.2 1.7', '0.5 1.2', '0.5 1.1']);
  });

  it('predicts the average of its trees', () => {
    const average = (predictWithTree(trees[0]!, 4) + predictWithTree(trees[1]!, 4)) / 2;
    expect(predictWithBagging(trees.slice(0, 2), 4)).toBeCloseTo(average);
  });
});

describe('boosting', () => {
  const model = trainBoosting(WAVE_TRAINING, 400, BOOSTING_RATE);
  const errors = [1, 50, 400].map((count) =>
    errorsOf((x) => predictWithBoosting({ ...model, stumps: model.stumps.slice(0, count) }, x)),
  );

  it('gives the errors in the notes: too simple, then good, then overfit', () => {
    expect(errors).toEqual(['1.9 1.9', '0.9 1.0', '0.3 1.3']);
  });
});
