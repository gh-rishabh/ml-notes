/** Sizes for a convolution with padding and strides, on square images and filters. */

/** Side of the feature map: ⌊(n + 2p − f) / s⌋ + 1. */
export function outputSize(imageSide: number, filterSide: number, padding = 0, stride = 1): number {
  return Math.floor((imageSide + 2 * padding - filterSide) / stride) + 1;
}

/** Padding that keeps the size the same with stride 1, for an odd filter side. */
export function samePadding(filterSide: number): number {
  return (filterSide - 1) / 2;
}

/** Keras's padding='same' gives ⌈n / s⌉, so the size stays the same only when the stride is 1. */
export function kerasSameSize(imageSide: number, stride: number): number {
  return Math.ceil(imageSide / stride);
}

/** Rows (and columns) at the far edge of the padded image that no window reaches, because the next jump would not fit. */
export function leftOverEdge(
  imageSide: number,
  filterSide: number,
  padding = 0,
  stride = 1,
): number {
  return (imageSide + 2 * padding - filterSide) % stride;
}

/** For each pixel of the original image, how many filter windows cover it. */
export function windowsPerPixel(
  imageSide: number,
  filterSide: number,
  padding = 0,
  stride = 1,
): number[][] {
  const padded = imageSide + 2 * padding;
  const side = outputSize(imageSide, filterSide, padding, stride);
  const counts = Array.from({ length: padded }, () => Array<number>(padded).fill(0));
  for (let row = 0; row < side; row++)
    for (let column = 0; column < side; column++)
      for (let i = 0; i < filterSide; i++)
        for (let j = 0; j < filterSide; j++) counts[row * stride + i]![column * stride + j]! += 1;
  return counts
    .slice(padding, padding + imageSide)
    .map((row) => row.slice(padding, padding + imageSide));
}

/** Map sides after several layers in a row, starting with the image side. */
export function sidesThroughLayers(
  imageSide: number,
  layers: number,
  next: (side: number) => number,
): number[] {
  const sides = [imageSide];
  for (let layer = 0; layer < layers; layer++) sides.push(next(sides.at(-1)!));
  return sides;
}
