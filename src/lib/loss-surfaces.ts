/** Made-up loss surfaces over two weights, and plain gradient descent on them, to show where it struggles. */

export type SurfaceName = 'bowl' | 'valleys' | 'saddle';

export interface LossSurface {
  loss: (x: number, y: number) => number;
  gradient: (x: number, y: number) => [number, number];
  start: [number, number];
}

export const LOSS_SURFACES: Record<SurfaceName, LossSurface> = {
  // 100 times steeper across (y) than along (x).
  bowl: {
    loss: (x, y) => 0.5 * (0.1 * x * x + 10 * y * y),
    gradient: (x, y) => [0.1 * x, 10 * y],
    start: [-2.6, 1.4],
  },
  // A shallow valley on the right and a deeper one on the left, with a hump between.
  valleys: {
    loss: (x, y) => (x * x - 4) ** 2 / 8 + 0.7 * x + y * y + 1.5,
    gradient: (x, y) => [(x * (x * x - 4)) / 2 + 0.7, 2 * y],
    start: [2.7, 1.6],
  },
  // Downhill along y from (0, 0), uphill along x: a saddle, with valleys at y = ±√2.
  saddle: {
    loss: (x, y) => x * x + 0.25 * y ** 4 - y * y + 1,
    gradient: (x, y) => [2 * x, y ** 3 - 2 * y],
    start: [2.6, 0.0001],
  },
};

export interface DescentRun {
  points: [number, number][];
  losses: number[];
  blewUp: boolean;
}

/** w_new = w_old − learning rate × gradient, for both weights, a fixed number of times. */
export function runGradientDescent(
  surface: LossSurface,
  start: [number, number],
  learningRate: number,
  steps = 100,
): DescentRun {
  let [x, y] = start;
  const points: [number, number][] = [[x, y]];
  const losses = [surface.loss(x, y)];
  for (let step = 0; step < steps; step += 1) {
    const [slopeX, slopeY] = surface.gradient(x, y);
    x -= learningRate * slopeX;
    y -= learningRate * slopeY;
    if (!Number.isFinite(x) || Math.abs(x) > 20 || Math.abs(y) > 20)
      return { points, losses, blewUp: true };
    points.push([x, y]);
    losses.push(surface.loss(x, y));
  }
  return { points, losses, blewUp: false };
}

/** How many times the path crosses y = 0: a sign of zig-zagging across the steep direction. */
export function zigZagCount(points: [number, number][]): number {
  return points.slice(1).filter(([, y], index) => Math.sign(y) !== Math.sign(points[index]![1]))
    .length;
}

/** Steps spent close to the saddle point's height (loss 1), where the surface is almost flat. */
export function stepsNearSaddle(losses: number[]): number {
  return losses.filter((loss) => Math.abs(loss - 1) < 0.05).length;
}

/** How far the last point is from the bottom of the bowl at (0, 0). */
export function distanceFromCentre([x, y]: [number, number]): number {
  return Math.hypot(x, y);
}
