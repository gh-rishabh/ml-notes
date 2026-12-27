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

/**
 * w_new = w_old − v, where v = momentum × v_old + learning rate × gradient, for both weights.
 * With momentum 0 this is plain gradient descent. With `nesterov`, the gradient is measured at the
 * look-ahead point w − momentum × v_old instead of at w.
 */
export function runGradientDescent(
  surface: LossSurface,
  start: [number, number],
  learningRate: number,
  steps = 100,
  momentum = 0,
  nesterov = false,
): DescentRun {
  let [x, y] = start;
  let velocityX = 0;
  let velocityY = 0;
  const points: [number, number][] = [[x, y]];
  const losses = [surface.loss(x, y)];
  for (let step = 0; step < steps; step += 1) {
    const [slopeX, slopeY] = nesterov
      ? surface.gradient(x - momentum * velocityX, y - momentum * velocityY)
      : surface.gradient(x, y);
    velocityX = momentum * velocityX + learningRate * slopeX;
    velocityY = momentum * velocityY + learningRate * slopeY;
    x -= velocityX;
    y -= velocityY;
    if (!Number.isFinite(x) || Math.abs(x) > 20 || Math.abs(y) > 20)
      return { points, losses, blewUp: true };
    points.push([x, y]);
    losses.push(surface.loss(x, y));
  }
  return { points, losses, blewUp: false };
}

/** The step from which the path stays within `distance` of the bottom at (0, 0), or 0 if it never settles. */
export function settledNearCentre(points: [number, number][], distance = 0.1): number {
  const index = points.findIndex((_, start) =>
    points.slice(start).every(([x, y]) => Math.hypot(x, y) < distance),
  );
  return index === -1 ? 0 : index;
}

/** The widest swing across the steep direction (y) after the first `from` steps: what is left of the zig-zag. */
export function zigZagWidthAfter(points: [number, number][], from = 20): number {
  return Math.max(0, ...points.slice(from).map(([, y]) => Math.abs(y)));
}

/** The map is x from −3 to 3 and y from −2 to 2, drawn in a 480 × 320 box. */
export const MAP_WIDTH = 480;
export const MAP_HEIGHT = 320;
export const mapX = (x: number) => ((x + 3) / 6) * MAP_WIDTH;
export const mapY = (y: number) => ((2 - y) / 4) * MAP_HEIGHT;

/**
 * Squares covering the map, each with a shade number from 0 (lowest loss) to `shades − 1`.
 * The square root spreads the shades out near the bottom, where the paths end.
 */
export function shadingCells(name: SurfaceName, cell = 12, shades = 7) {
  const surface = LOSS_SURFACES[name];
  const cells: { x: number; y: number; loss: number }[] = [];
  for (let py = 0; py < MAP_HEIGHT; py += cell) {
    for (let px = 0; px < MAP_WIDTH; px += cell) {
      const x = ((px + cell / 2) / MAP_WIDTH) * 6 - 3;
      const y = 2 - ((py + cell / 2) / MAP_HEIGHT) * 4;
      cells.push({ x: px, y: py, loss: surface.loss(x, y) });
    }
  }
  const low = Math.min(...cells.map((item) => item.loss));
  const high = Math.max(...cells.map((item) => item.loss));
  return cells.map(({ x, y, loss }) => ({
    x,
    y,
    shade: Math.min(shades - 1, Math.floor(Math.sqrt((loss - low) / (high - low)) * shades)),
  }));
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
