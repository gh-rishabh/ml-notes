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
