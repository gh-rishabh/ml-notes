/** Pooling: shrinking a feature map by summing up each small window with one number. */
import { outputSize } from './padding-and-strides';

export type Grid = number[][];
export type PoolingKind = 'max' | 'average' | 'min';

/** A 4 × 4 feature map after ReLU, used in the step-by-step example. */
export const SAMPLE_FEATURE_MAP: Grid = [
  [1, 3, 2, 0],
  [4, 6, 1, 2],
  [0, 2, 7, 5],
  [1, 1, 3, 8],
];

export function combine(values: number[], kind: PoolingKind): number {
  if (kind === 'max') return Math.max(...values);
  if (kind === 'min') return Math.min(...values);
  return values.reduce((sum, value) => sum + value, 0) / values.length;
}

/** The values inside one window, row by row. */
export function poolingWindow(map: Grid, row: number, column: number, size: number): number[] {
  return map.slice(row, row + size).flatMap((line) => line.slice(column, column + size));
}

/** Pools a map with square windows. Leftover rows and columns at the edge are dropped, like a convolution. */
export function pool(map: Grid, kind: PoolingKind, size = 2, stride = 2): Grid {
  const side = outputSize(map.length, size, 0, stride);
  return Array.from({ length: side }, (_, row) =>
    Array.from({ length: side }, (_, column) =>
      combine(poolingWindow(map, row * stride, column * stride, size), kind),
    ),
  );
}

/** Global pooling: each whole map becomes one number. */
export function globalPool(maps: Grid[], kind: PoolingKind): number[] {
  return maps.map((map) => combine(map.flat(), kind));
}

/** Memory for feature maps, in megabytes, with 4-byte (32-bit) numbers. */
export function featureMapMegabytes(side: number, depth: number, batch = 1): number {
  return (side * side * depth * 4 * batch) / 1_000_000;
}

/** A 6 × 6 map with a small feature (6 above 9) moved `shift` pixels to the right. */
export function shiftedFeature(shift: number): Grid {
  const map = Array.from({ length: 6 }, () => Array<number>(6).fill(0));
  map[0]![shift] = 6;
  map[1]![shift] = 9;
  return map;
}
