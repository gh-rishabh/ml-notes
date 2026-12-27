import { describe, expect, it } from 'vitest';
import {
  BLACK_OVER_WHITE,
  BLUR_FILTER,
  WHITE_STRIPE,
  convolutionParameterCount,
  convolveChannels,
  featureMapSize,
  DIGIT_NINE,
  EDGE_FILTERS,
  convolutionWeightCount,
  convolve,
  denseWeightCount,
  keepPositive,
  windowSum,
} from '../src/lib/convolution';

describe('convolve', () => {
  it('makes an 8 × 8 feature map from a 10 × 10 image and a 3 × 3 filter', () => {
    const map = convolve(DIGIT_NINE, EDGE_FILTERS.vertical.weights);
    expect(map).toHaveLength(8);
    expect(map[0]).toHaveLength(8);
  });

  it('adds up image × filter under the window', () => {
    const image = [
      [1, 2, 3],
      [4, 5, 6],
      [7, 8, 9],
    ];
    expect(windowSum(image, EDGE_FILTERS.vertical.weights, 0, 0)).toBe(3 - 1 + 6 - 4 + 9 - 7);
  });

  it('lights up most strongly along the 9’s right-hand stroke for the vertical edge filter', () => {
    const map = keepPositive(convolve(DIGIT_NINE, EDGE_FILTERS.vertical.weights));
    const strongest = Math.max(...map.flat());
    expect(strongest).toBe(3);
    expect(map[2]![6]).toBe(3);
    expect(map.map((row) => row[6]).filter((value) => value! >= 2)).toHaveLength(6);
  });

  it('lights up along the bottom of the loop and the bottom bar for the horizontal edge filter', () => {
    const map = keepPositive(convolve(DIGIT_NINE, EDGE_FILTERS.horizontal.weights));
    expect(map[3]!.slice(2, 6)).toEqual([2, 3, 3, 2]);
    expect(map[7]!.slice(1, 6)).toEqual([1, 2, 3, 3, 2]);
  });
});

describe('weight counts', () => {
  it('matches 40 × 40 pixels into 100 neurons: 160,000 weights', () => {
    expect(denseWeightCount(40, 100)).toBe(160_000);
    expect(denseWeightCount(1000, 100)).toBe(100_000_000);
  });

  it('stays the same for any image size with 3 × 3 filters', () => {
    expect(convolutionWeightCount(100)).toBe(900);
  });
});

describe('the black-over-white example', () => {
  it('lights up the middle rows at 3 × 255 = 765 with the horizontal edge filter', () => {
    const map = convolve(BLACK_OVER_WHITE, EDGE_FILTERS.horizontal.weights);
    expect(map.map((row) => row[0])).toEqual([0, 765, 765, 0]);
    expect(map.every((row) => row.every((value) => value === row[0]))).toBe(true);
  });

  it('finds nothing with the vertical edge filter', () => {
    expect(
      convolve(BLACK_OVER_WHITE, EDGE_FILTERS.vertical.weights)
        .flat()
        .every((value) => value === 0),
    ).toBe(true);
  });

  it('turns the sharp edge into a smooth step with the blur filter', () => {
    const map = convolve(BLACK_OVER_WHITE, BLUR_FILTER);
    expect(map.map((row) => Math.round(row[0]!))).toEqual([0, 85, 170, 255]);
  });

  it('finds both sides of a white stripe with the vertical edge filter, one positive and one negative', () => {
    const row = convolve(WHITE_STRIPE, EDGE_FILTERS.vertical.weights)[0]!;
    expect(row).toEqual([765, 765, -765, -765]);
  });
});

describe('sizes and parameters', () => {
  it('gives n − m + 1', () => {
    expect(featureMapSize(6, 3)).toBe(4);
    expect(featureMapSize(28, 3)).toBe(26);
  });

  it('counts m × m × channels weights plus a bias per filter', () => {
    expect(convolutionParameterCount(3, 3, 1)).toBe(28);
    expect(convolutionParameterCount(3, 3, 10)).toBe(280);
  });

  it('adds the channels together into one map', () => {
    const channel = [
      [1, 1],
      [1, 1],
    ];
    const slice = [[1]];
    expect(convolveChannels([channel, channel, channel], [slice, slice, slice])).toEqual([
      [3, 3],
      [3, 3],
    ]);
  });
});
