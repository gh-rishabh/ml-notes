/**
 * A line y = w × x + b fitted to data where x is a sparse feature (1 in 10 rows of 100, 0 elsewhere),
 * by plain gradient descent, momentum, AdaGrad, RMSProp or Adam. It shows why one learning rate for
 * every weight fails, and how the adaptive optimizers fix it.
 */
import { createRandom } from './ensembles';

export interface SparseSample {
  x: number[];
  y: number[];
}

/** 100 rows: x = 1 in every 10th row (like "studied at IIT"), y = 3x + 1 plus a little noise. */
export function makeSparseSample(seed = 7, rows = 100): SparseSample {
  const random = createRandom(seed);
  for (let warmUp = 0; warmUp < 10; warmUp += 1) random();
  const x = Array.from({ length: rows }, (_, row) => (row % 10 === 0 ? 1 : 0));
  const y = x.map((value) => 3 * value + 1 + 0.3 * (random() + random() + random() - 1.5));
  return { x, y };
}

/** Mean squared error of the line. */
export function sparseLoss({ x, y }: SparseSample, w: number, b: number): number {
  return x.reduce((sum, value, row) => sum + (w * value + b - y[row]!) ** 2, 0) / x.length;
}

/** ∂L/∂w adds error × x over the rows, so rows with x = 0 add nothing. ∂L/∂b adds error × 1 for every row. */
export function sparseGradient({ x, y }: SparseSample, w: number, b: number): [number, number] {
  let slopeW = 0;
  let slopeB = 0;
  x.forEach((value, row) => {
    const error = w * value + b - y[row]!;
    slopeW += (2 * error * value) / x.length;
    slopeB += (2 * error) / x.length;
  });
  return [slopeW, slopeB];
}

/** The exact best fit, from the least-squares formula. */
export function sparseBestFit({ x, y }: SparseSample): [number, number] {
  const rows = x.length;
  const sumX = x.reduce((sum, value) => sum + value, 0);
  const sumY = y.reduce((sum, value) => sum + value, 0);
  const sumXX = x.reduce((sum, value) => sum + value * value, 0);
  const sumXY = x.reduce((sum, value, row) => sum + value * y[row]!, 0);
  const w = (rows * sumXY - sumX * sumY) / (rows * sumXX - sumX * sumX);
  return [w, (sumY - w * sumX) / rows];
}

export type SparseOptimizer = 'descent' | 'momentum' | 'adagrad' | 'rmsprop' | 'adam';

export interface SparseRun {
  points: [number, number][];
  /** The adaptive optimizers' learning rate for w and for b at each step: η ÷ (√v + ε). Empty for the others. */
  rates: [number, number][];
  /** The step from which it stays within 0.1 of the best fit, or 0 if it never does. */
  settledAt: number;
  distance: number;
}

export const SPARSE_START: [number, number] = [-2, -2];
const EPSILON = 1e-8;

export function runSparseOptimizer(
  data: SparseSample,
  optimizer: SparseOptimizer,
  learningRate: number,
  steps = 100,
  /** Momentum's β, RMSProp's β for its average of squared gradients, or Adam's β₁. */
  beta = 0.9,
  /** Adam only: β₂ for its average of squared gradients, and whether to correct the start at 0. */
  { beta2 = 0.999, biasCorrection = true } = {},
): SparseRun {
  let [w, b] = SPARSE_START;
  let velocityW = 0;
  let velocityB = 0;
  let squaresW = 0;
  let squaresB = 0;
  const points: [number, number][] = [[w, b]];
  const rates: [number, number][] = [];
  for (let step = 0; step < steps; step += 1) {
    const [slopeW, slopeB] = sparseGradient(data, w, b);
    if (optimizer === 'descent') {
      w -= learningRate * slopeW;
      b -= learningRate * slopeB;
    } else if (optimizer === 'momentum') {
      velocityW = beta * velocityW + learningRate * slopeW;
      velocityB = beta * velocityB + learningRate * slopeB;
      w -= velocityW;
      b -= velocityB;
    } else if (optimizer === 'adam') {
      // Momentum's average of gradients (m) and RMSProp's average of squared gradients (v).
      velocityW = beta * velocityW + (1 - beta) * slopeW;
      velocityB = beta * velocityB + (1 - beta) * slopeB;
      squaresW = beta2 * squaresW + (1 - beta2) * slopeW ** 2;
      squaresB = beta2 * squaresB + (1 - beta2) * slopeB ** 2;
      const count = step + 1;
      const correctM = biasCorrection ? 1 - beta ** count : 1;
      const correctV = biasCorrection ? 1 - beta2 ** count : 1;
      const rateW = learningRate / (Math.sqrt(squaresW / correctV) + EPSILON);
      const rateB = learningRate / (Math.sqrt(squaresB / correctV) + EPSILON);
      rates.push([rateW, rateB]);
      w -= (rateW * velocityW) / correctM;
      b -= (rateB * velocityB) / correctM;
    } else {
      if (optimizer === 'adagrad') {
        // AdaGrad adds up every squared gradient, so v only grows.
        squaresW += slopeW ** 2;
        squaresB += slopeB ** 2;
      } else {
        // RMSProp keeps a weighted average instead, so old gradients fade.
        squaresW = beta * squaresW + (1 - beta) * slopeW ** 2;
        squaresB = beta * squaresB + (1 - beta) * slopeB ** 2;
      }
      const rateW = learningRate / (Math.sqrt(squaresW) + EPSILON);
      const rateB = learningRate / (Math.sqrt(squaresB) + EPSILON);
      rates.push([rateW, rateB]);
      w -= rateW * slopeW;
      b -= rateB * slopeB;
    }
    points.push([w, b]);
  }
  const [bestW, bestB] = sparseBestFit(data);
  const distances = points.map(([pointW, pointB]) => Math.hypot(pointW - bestW, pointB - bestB));
  const settled = distances.findIndex((_, start) =>
    distances.slice(start).every((distance) => distance < 0.1),
  );
  return { points, rates, settledAt: settled === -1 ? 0 : settled, distance: distances.at(-1)! };
}

/** The map is w from −3 to 5 and b from −3 to 3, in a 480 × 360 box. */
export const SPARSE_MAP = { width: 480, height: 360, minW: -3, maxW: 5, minB: -3, maxB: 3 };
export const sparseMapX = (w: number) =>
  ((w - SPARSE_MAP.minW) / (SPARSE_MAP.maxW - SPARSE_MAP.minW)) * SPARSE_MAP.width;
export const sparseMapY = (b: number) =>
  ((SPARSE_MAP.maxB - b) / (SPARSE_MAP.maxB - SPARSE_MAP.minB)) * SPARSE_MAP.height;

/** Squares covering the map, each with a shade from 0 (lowest loss) to `shades − 1`. */
export function sparseShadingCells(data: SparseSample, cell = 12, shades = 7) {
  const cells: { x: number; y: number; loss: number }[] = [];
  for (let py = 0; py < SPARSE_MAP.height; py += cell) {
    for (let px = 0; px < SPARSE_MAP.width; px += cell) {
      const w =
        SPARSE_MAP.minW +
        ((px + cell / 2) / SPARSE_MAP.width) * (SPARSE_MAP.maxW - SPARSE_MAP.minW);
      const b =
        SPARSE_MAP.maxB -
        ((py + cell / 2) / SPARSE_MAP.height) * (SPARSE_MAP.maxB - SPARSE_MAP.minB);
      cells.push({ x: px, y: py, loss: sparseLoss(data, w, b) });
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
