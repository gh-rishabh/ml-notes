/**
 * Batch, stochastic and mini-batch gradient descent on one small sample problem: fitting
 * y = w·x + b to noisy points from y = 3x + 2. They differ only in how many rows make each update.
 */
import { createRandom } from './ensembles';

export interface Row {
  x: number;
  y: number;
}

export interface Step {
  w: number;
  b: number;
  loss: number;
  /** Epochs done so far, with a fraction for updates in the middle of an epoch. */
  epoch: number;
}

export type GradientDescentType = 'batch' | 'stochastic' | 'mini-batch';

export const SAMPLE_SEED = 7;

export function makeSampleRows(count = 400, seed = SAMPLE_SEED): Row[] {
  const random = createRandom(seed);
  return Array.from({ length: count }, () => {
    const x = random();
    // Box–Muller turns two even random numbers into one bell-curve number.
    const noise = Math.sqrt(-2 * Math.log(random() + 1e-12)) * Math.cos(2 * Math.PI * random());
    return { x, y: 3 * x + 2 + 0.3 * noise };
  });
}

export function meanSquaredError(rows: Row[], w: number, b: number): number {
  return rows.reduce((total, { x, y }) => total + (w * x + b - y) ** 2, 0) / rows.length;
}

export function updatesPerEpoch(rows: number, batchSize: number): number {
  return Math.ceil(rows / batchSize);
}

/** The size of every batch in one epoch. The last one is smaller when the rows don't divide evenly. */
export function batchSizes(rows: number, batchSize: number): number[] {
  return Array.from({ length: updatesPerEpoch(rows, batchSize) }, (_, index) =>
    Math.min(batchSize, rows - index * batchSize),
  );
}

export function gradientDescentType(rows: number, batchSize: number): GradientDescentType {
  if (batchSize >= rows) return 'batch';
  if (batchSize === 1) return 'stochastic';
  return 'mini-batch';
}

/** Trains from w = 0, b = 0 and records every update. Rows are shuffled at the start of each epoch. */
export function train(
  rows: Row[],
  batchSize: number,
  epochs: number,
  learningRate: number,
  seed = SAMPLE_SEED,
): Step[] {
  const random = createRandom(seed + 1);
  const order = rows.map((_, index) => index);
  const perEpoch = updatesPerEpoch(rows.length, batchSize);
  let w = 0;
  let b = 0;
  const steps: Step[] = [{ w, b, loss: meanSquaredError(rows, w, b), epoch: 0 }];
  for (let epoch = 0; epoch < epochs; epoch += 1) {
    for (let index = order.length - 1; index > 0; index -= 1) {
      const swap = Math.floor(random() * (index + 1));
      [order[index], order[swap]] = [order[swap]!, order[index]!];
    }
    for (let batch = 0; batch < perEpoch; batch += 1) {
      const chosen = order.slice(batch * batchSize, (batch + 1) * batchSize);
      let slopeW = 0;
      let slopeB = 0;
      for (const rowIndex of chosen) {
        const { x, y } = rows[rowIndex]!;
        const error = w * x + b - y;
        slopeW += 2 * error * x;
        slopeB += 2 * error;
      }
      w -= (learningRate * slopeW) / chosen.length;
      b -= (learningRate * slopeB) / chosen.length;
      steps.push({
        w,
        b,
        loss: meanSquaredError(rows, w, b),
        epoch: epoch + (batch + 1) / perEpoch,
      });
    }
  }
  return steps;
}

/** The best w and b, worked out directly with least squares, to mark the true minimum. */
export function bestFit(rows: Row[]): { w: number; b: number } {
  const meanX = rows.reduce((total, row) => total + row.x, 0) / rows.length;
  const meanY = rows.reduce((total, row) => total + row.y, 0) / rows.length;
  const covariance = rows.reduce((total, row) => total + (row.x - meanX) * (row.y - meanY), 0);
  const variance = rows.reduce((total, row) => total + (row.x - meanX) ** 2, 0);
  const w = covariance / variance;
  return { w, b: meanY - w * meanX };
}

/**
 * Points around the curve where the loss is `extra` above its minimum. The loss is a bowl in
 * (w, b), so each such curve is an ellipse.
 */
export function lossContour(rows: Row[], extra: number, points = 72): { w: number; b: number }[] {
  const { w: bestW, b: bestB } = bestFit(rows);
  const meanXX = rows.reduce((total, row) => total + row.x * row.x, 0) / rows.length;
  const meanX = rows.reduce((total, row) => total + row.x, 0) / rows.length;
  // Loss − minimum = [dw db] · [[meanXX, meanX], [meanX, 1]] · [dw db]
  const trace = meanXX + 1;
  const gap = Math.sqrt(((meanXX - 1) / 2) ** 2 + meanX ** 2);
  const big = trace / 2 + gap;
  const small = trace / 2 - gap;
  const angle = Math.atan2(big - meanXX, meanX);
  return Array.from({ length: points + 1 }, (_, index) => {
    const turn = (index / points) * 2 * Math.PI;
    const along = Math.sqrt(extra / big) * Math.cos(turn);
    const across = Math.sqrt(extra / small) * Math.sin(turn);
    return {
      w: bestW + along * Math.cos(angle) - across * Math.sin(angle),
      b: bestB + along * Math.sin(angle) + across * Math.cos(angle),
    };
  });
}
