/** Sliding a small filter over an image, and counting the weights a CNN saves compared with an ANN. */

export type Grid = number[][];

/** A 10 × 10 picture of the digit 9: 1 is ink, 0 is blank. */
export const DIGIT_NINE: Grid = [
  '0001111000',
  '0010000100',
  '0100000010',
  '0100000010',
  '0010000110',
  '0001111010',
  '0000000010',
  '0000000010',
  '0000000100',
  '0001111000',
].map((row) => [...row].map(Number));

export const EDGE_FILTERS = {
  vertical: {
    name: 'Vertical edge',
    looksFor: 'vertical edges: blank on the left, ink on the right',
    foundAt: 'along the right-hand stroke',
    weights: [
      [-1, 0, 1],
      [-1, 0, 1],
      [-1, 0, 1],
    ],
  },
  horizontal: {
    name: 'Horizontal edge',
    looksFor: 'horizontal edges: blank above, ink below',
    foundAt: 'along the bottom of the loop and the bottom bar',
    weights: [
      [-1, -1, -1],
      [0, 0, 0],
      [1, 1, 1],
    ],
  },
} satisfies Record<string, { name: string; looksFor: string; foundAt: string; weights: Grid }>;

/** One cell of the feature map: the sum of image × filter for the window whose top left is (row, column). */
export function windowSum(image: Grid, filter: Grid, row: number, column: number): number {
  return filter.reduce(
    (sum, filterRow, i) =>
      sum +
      filterRow.reduce((rowSum, weight, j) => rowSum + weight * image[row + i]![column + j]!, 0),
    0,
  );
}

/** Slides the filter over every position where it fits completely, without padding, one step at a time. */
export function convolve(image: Grid, filter: Grid): Grid {
  const rows = image.length - filter.length + 1;
  const columns = image[0]!.length - filter[0]!.length + 1;
  return Array.from({ length: rows }, (_, row) =>
    Array.from({ length: columns }, (_, column) => windowSum(image, filter, row, column)),
  );
}

/** ReLU on every cell: negative values become 0. */
export function keepPositive(grid: Grid): Grid {
  return grid.map((row) => row.map((value) => Math.max(0, value)));
}

/** Weights from a grey side × side image into a fully connected layer of `units` neurons. */
export function denseWeightCount(side: number, units: number): number {
  return side * side * units;
}

/** Weights in a convolution layer of `filters` filters, each size × size, on a grey image. Any image size. */
export function convolutionWeightCount(filters: number, size = 3): number {
  return filters * size * size;
}

/** A 6 × 6 greyscale image: the top half black (0), the bottom half white (255). */
export const BLACK_OVER_WHITE: Grid = Array.from({ length: 6 }, (_, row) =>
  Array<number>(6).fill(row < 3 ? 0 : 255),
);

/** The same size, with a white vertical stripe on black, to show what a vertical edge filter finds. */
export const WHITE_STRIPE: Grid = Array.from({ length: 6 }, () => [0, 0, 255, 255, 0, 0]);

/** Averages each 3 × 3 patch: every weight is 1/9. */
export const BLUR_FILTER: Grid = Array.from({ length: 3 }, () => Array<number>(3).fill(1 / 9));

/** Side of the feature map for an n × n image and an m × m filter, with no padding and a step of 1. */
export function featureMapSize(imageSide: number, filterSide: number): number {
  return imageSide - filterSide + 1;
}

/** Learned numbers in a convolution layer: each filter has m × m × channels weights and one bias. */
export function convolutionParameterCount(
  filterSide: number,
  channels: number,
  filters: number,
): number {
  return (filterSide * filterSide * channels + 1) * filters;
}

/** Convolution over several channels: one filter slice per channel, and all the products added into one map. */
export function convolveChannels(channels: Grid[], filterSlices: Grid[]): Grid {
  const maps = channels.map((channel, index) => convolve(channel, filterSlices[index]!));
  return maps[0]!.map((row, r) =>
    row.map((_, c) => maps.reduce((sum, map) => sum + map[r]![c]!, 0)),
  );
}
