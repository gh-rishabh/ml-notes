import { describe, expect, it } from 'vitest';
import {
  SAMPLE_FEATURE_MAP,
  featureMapMegabytes,
  globalPool,
  pool,
  shiftedFeature,
} from '../src/lib/pooling';
import { outputSize, sidesThroughLayers } from '../src/lib/padding-and-strides';

describe('pooling the sample map', () => {
  it('keeps the largest of each 2 × 2 window', () => {
    expect(pool(SAMPLE_FEATURE_MAP, 'max')).toEqual([
      [6, 2],
      [2, 8],
    ]);
  });

  it('averages each window', () => {
    expect(pool(SAMPLE_FEATURE_MAP, 'average')).toEqual([
      [3.5, 1.25],
      [1, 5.75],
    ]);
  });

  it('keeps the smallest, which after ReLU is often 0', () => {
    expect(pool(SAMPLE_FEATURE_MAP, 'min')).toEqual([
      [1, 0],
      [0, 3],
    ]);
  });

  it('turns each whole map into one number with global pooling', () => {
    expect(globalPool([SAMPLE_FEATURE_MAP], 'max')).toEqual([8]);
    expect(globalPool([SAMPLE_FEATURE_MAP], 'average')).toEqual([46 / 16]);
  });
});

describe('sizes', () => {
  it('halves the side, rounding down: 28, 26, 13, 11, 5 in the Keras example', () => {
    const afterConvolution = outputSize(28, 3);
    const afterPooling = outputSize(afterConvolution, 2, 0, 2);
    const afterSecond = outputSize(afterPooling, 3);
    expect([afterConvolution, afterPooling, afterSecond, outputSize(afterSecond, 2, 0, 2)]).toEqual(
      [26, 13, 11, 5],
    );
    expect(sidesThroughLayers(226, 1, (side) => outputSize(side, 2, 0, 2))).toEqual([226, 113]);
  });

  it('drops the leftover row and column of an odd map', () => {
    const map = Array.from({ length: 5 }, (_, row) =>
      Array.from({ length: 5 }, (_, column) => row * 5 + column),
    );
    expect(pool(map, 'max')).toEqual([
      [6, 8],
      [16, 18],
    ]);
  });

  it('needs about 20 MB per image for 226 × 226 × 100 maps, and a quarter after pooling', () => {
    expect(featureMapMegabytes(226, 100)).toBeCloseTo(20.43, 2);
    expect(featureMapMegabytes(226, 100, 32)).toBeCloseTo(653.8, 1);
    expect(featureMapMegabytes(113, 100)).toBeCloseTo(5.11, 2);
  });
});

describe('the shift test', () => {
  const pooledAt = (shift: number) => pool(shiftedFeature(shift), 'max', 2, 2);

  it('gives the same output for a 1-pixel shift inside the window', () => {
    expect(pooledAt(1)).toEqual(pooledAt(0));
  });

  it('changes when the feature crosses into the next window', () => {
    expect(pooledAt(2)).not.toEqual(pooledAt(0));
    expect(pooledAt(2)[0]).toEqual([0, 9, 0]);
  });
});
