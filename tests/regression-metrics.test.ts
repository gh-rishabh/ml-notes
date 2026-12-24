import { describe, expect, it } from 'vitest';
import { SAMPLE_PEOPLE } from '../src/lib/linear-regression';
import {
  adjustedRSquared,
  meanAbsoluteError,
  meanSquaredError,
  rootMeanSquaredError,
  rSquared,
  squaredErrorFromAverage,
} from '../src/lib/regression-metrics';

const errors = [4, -8, 8, -8, 4];

describe('error metrics', () => {
  it('gives the values in the notes for the five sample people', () => {
    expect(meanSquaredError(errors)).toBeCloseTo(44.8);
    expect(meanAbsoluteError(errors)).toBeCloseTo(6.4);
    expect(rootMeanSquaredError(errors)).toBeCloseTo(6.69, 2);
  });

  it('moves RMSE more than MAE when one error becomes an outlier', () => {
    const withOutlier = [4, -8, 8, -8, 40];
    expect(meanAbsoluteError(withOutlier)).toBeCloseTo(13.6);
    expect(rootMeanSquaredError(withOutlier)).toBeCloseTo(19.0, 1);
    expect(meanSquaredError(withOutlier)).toBeCloseTo(361.6);
  });
});

describe('R² and adjusted R²', () => {
  it('gives the values in the notes for the five sample people', () => {
    const total = squaredErrorFromAverage(SAMPLE_PEOPLE.map((person) => person.height));
    expect(total).toBeCloseTo(864);
    expect(rSquared(224, total)).toBeCloseTo(0.74, 2);
  });

  it('falls when a feature adds almost nothing', () => {
    expect(adjustedRSquared(0.9, 8, 2)).toBeCloseTo(0.86);
    expect(adjustedRSquared(0.91, 8, 3)).toBeCloseTo(0.84, 2);
  });
});
