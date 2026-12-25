import { growRegressionTree, mean, predictWithTree, type RegressionNode } from './decision-tree';
import type { Point } from './polynomial-fit';

/** Random numbers that are the same on every visit, so the notes can name exact results. */
export function createRandom(seed: number): () => number {
  let state = seed;
  return () => {
    state = (state * 48271) % 2147483647;
    return state / 2147483647;
  };
}

/** As many rows as the data has, picked at random with repeats allowed. */
export function drawBootstrap<T>(rows: T[], random: () => number): T[] {
  return rows.map(() => rows[Math.floor(random() * rows.length)]!);
}

/** Bagging: deep trees that never see each other, each grown on its own random rows. */
export function trainBagging(points: Point[], count: number, seed: number): RegressionNode[] {
  const random = createRandom(seed);
  return Array.from({ length: count }, () => growRegressionTree(drawBootstrap(points, random), 20));
}

export function predictWithBagging(trees: RegressionNode[], x: number): number {
  return mean(trees.map((tree) => predictWithTree(tree, x)));
}

export interface BoostedModel {
  /** The first guess: the average of all the training rows. */
  start: number;
  learningRate: number;
  stumps: RegressionNode[];
}

export function predictWithBoosting({ start, learningRate, stumps }: BoostedModel, x: number) {
  return stumps.reduce((sum, stump) => sum + learningRate * predictWithTree(stump, x), start);
}

/** Boosting: each stump is trained on the errors that all the earlier models left behind. */
export function trainBoosting(points: Point[], count: number, learningRate: number): BoostedModel {
  const model: BoostedModel = { start: mean(points.map(({ y }) => y)), learningRate, stumps: [] };
  for (let round = 0; round < count; round += 1) {
    const errors = points.map(({ x, y }) => ({ x, y: y - predictWithBoosting(model, x) }));
    model.stumps.push(growRegressionTree(errors, 1));
  }
  return model;
}

/** Made-up points around a wave, with noise. The models learn only from these. */
export const WAVE_TRAINING: Point[] = [
  { x: 0.1, y: 5.1 },
  { x: 0.2, y: 6.4 },
  { x: 0.5, y: 7 },
  { x: 1.1, y: 6.9 },
  { x: 2, y: 9 },
  { x: 2.4, y: 7.2 },
  { x: 2.5, y: 7.1 },
  { x: 2.6, y: 7.1 },
  { x: 2.9, y: 7.1 },
  { x: 3, y: 4.9 },
  { x: 3.3, y: 5 },
  { x: 3.4, y: 4.1 },
  { x: 4, y: 4.3 },
  { x: 4.5, y: 1.5 },
  { x: 4.7, y: 2.3 },
  { x: 4.9, y: 3 },
  { x: 6.1, y: 2.4 },
  { x: 6.6, y: 5.9 },
  { x: 7.4, y: 6.6 },
  { x: 7.5, y: 9.1 },
  { x: 8, y: 9.6 },
  { x: 8.3, y: 5.8 },
  { x: 8.5, y: 7.2 },
  { x: 9, y: 5.3 },
  { x: 9.2, y: 7.8 },
  { x: 9.2, y: 6.9 },
  { x: 9.4, y: 5.1 },
  { x: 9.5, y: 6.1 },
  { x: 9.8, y: 5.5 },
  { x: 9.9, y: 4.5 },
];

/** Points from the same wave that the models never see while training. */
export const WAVE_TEST: Point[] = [
  { x: 0.1, y: 4.6 },
  { x: 0.2, y: 4.7 },
  { x: 0.5, y: 6 },
  { x: 0.7, y: 8.5 },
  { x: 2.7, y: 5.1 },
  { x: 3.2, y: 4 },
  { x: 3.6, y: 4.5 },
  { x: 3.7, y: 4.2 },
  { x: 3.7, y: 3.1 },
  { x: 3.7, y: 3.8 },
  { x: 3.7, y: 2.9 },
  { x: 4.7, y: 2.4 },
  { x: 4.8, y: 3.5 },
  { x: 4.8, y: 2 },
  { x: 4.9, y: 2 },
  { x: 5.2, y: 3 },
  { x: 5.8, y: 3.6 },
  { x: 6.7, y: 6.2 },
  { x: 6.9, y: 7.2 },
  { x: 7.1, y: 6.2 },
  { x: 7.3, y: 7.4 },
  { x: 7.5, y: 7.6 },
  { x: 7.5, y: 7.6 },
  { x: 7.6, y: 7.4 },
  { x: 7.7, y: 5.9 },
  { x: 7.8, y: 7.1 },
  { x: 8.5, y: 7.2 },
  { x: 8.5, y: 6.2 },
  { x: 9.9, y: 6.7 },
  { x: 9.9, y: 6.2 },
];

/** The random seed used on the page, so the numbers in the notes match the graph. */
export const BAGGING_SEED = 7;
export const BOOSTING_RATE = 0.3;
