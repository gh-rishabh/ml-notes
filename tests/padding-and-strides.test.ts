import { describe, expect, it } from 'vitest';
import {
  kerasSameSize,
  leftOverEdge,
  outputSize,
  samePadding,
  sidesThroughLayers,
  windowsPerPixel,
} from '../src/lib/padding-and-strides';

describe('output size', () => {
  it('shrinks without padding', () => {
    expect(outputSize(5, 3)).toBe(3);
    expect(sidesThroughLayers(28, 3, (side) => outputSize(side, 3))).toEqual([28, 26, 24, 22]);
  });

  it('keeps the size with padding 1 and a 3 × 3 filter', () => {
    expect(outputSize(5, 3, 1)).toBe(5);
    expect(samePadding(3)).toBe(1);
    expect(samePadding(5)).toBe(2);
  });

  it('uses the stride and rounds down', () => {
    expect(outputSize(7, 3, 0, 2)).toBe(3);
    expect(outputSize(7, 3, 1, 2)).toBe(4);
    expect(outputSize(6, 3, 0, 2)).toBe(2);
    expect(leftOverEdge(6, 3, 0, 2)).toBe(1);
    expect(leftOverEdge(7, 3, 0, 2)).toBe(0);
  });

  it('matches Keras same padding with stride 2: 28, 14, 7, 4', () => {
    expect(sidesThroughLayers(28, 3, (side) => kerasSameSize(side, 2))).toEqual([28, 14, 7, 4]);
    expect(sidesThroughLayers(28, 3, (side) => outputSize(side, 3, 1, 2))).toEqual([28, 14, 7, 4]);
  });
});

describe('windows per pixel', () => {
  it('uses the corner once and the centre 9 times without padding', () => {
    const counts = windowsPerPixel(5, 3);
    expect(counts[0]![0]).toBe(1);
    expect(counts[0]![2]).toBe(3);
    expect(counts[1]![1]).toBe(4);
    expect(counts[2]![2]).toBe(9);
  });

  it('uses the corner 4 times with padding 1', () => {
    const counts = windowsPerPixel(5, 3, 1);
    expect(counts[0]![0]).toBe(4);
    expect(counts[2]![2]).toBe(9);
  });

  it('leaves pixels unused when the stride is bigger than the filter', () => {
    expect(windowsPerPixel(7, 3, 0, 4).flat()).toContain(0);
    expect(windowsPerPixel(7, 3, 0, 2).flat()).not.toContain(0);
  });
});
