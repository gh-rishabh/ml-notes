/**
 * A small neural network trained from scratch, used for real experiments in the notes: noisy
 * points around a straight line, and a network that can use dropout, L1 or L2.
 */
import { createRandom } from './ensembles';

export interface Point {
  x: number;
  y: number;
}

/** Noisy points around the straight line y = 0.6x: a few to train on, more to test on. */
export function makeNoisyLineSample(seed = 11): { train: Point[]; test: Point[] } {
  const random = createRandom(seed);
  for (let warmUp = 0; warmUp < 10; warmUp += 1) random();
  const point = () => {
    const x = -1 + 2 * random();
    const noise = Math.sqrt(-2 * Math.log(random() + 1e-12)) * Math.cos(2 * Math.PI * random());
    return { x, y: 0.6 * x + 0.25 * noise };
  };
  return {
    train: Array.from({ length: 20 }, point),
    test: Array.from({ length: 60 }, point),
  };
}

/** Noisy points around a curve, y = sin(πx), that no straight line can fit. */
export function makeNoisyCurveSample(seed = 21): { train: Point[]; test: Point[] } {
  const random = createRandom(seed);
  for (let warmUp = 0; warmUp < 10; warmUp += 1) random();
  const point = () => {
    const x = -1 + 2 * random();
    const noise = Math.sqrt(-2 * Math.log(random() + 1e-12)) * Math.cos(2 * Math.PI * random());
    return { x, y: Math.sin(Math.PI * x) + 0.1 * noise };
  };
  return {
    train: Array.from({ length: 40 }, point),
    test: Array.from({ length: 60 }, point),
  };
}

export interface TrainingSettings {
  /** Share of hidden neurons switched off at each step, for each point. */
  dropoutRate?: number;
  /** L1 strength: Keras-style, the loss gets l1 × Σ|w| added. */
  l1?: number;
  /** L2 strength: Keras-style, the loss gets l2 × Σw² added. */
  l2?: number;
  /** ReLU, or 'linear' for no activation at all. */
  activation?: 'relu' | 'linear';
  /** Random starting weights (the default), or every weight set to the same number. */
  startingWeights?: 'random' | number;
  hidden?: number;
  steps?: number;
  learningRate?: number;
  seed?: number;
}

export interface TrainedNetwork {
  predict: (x: number) => number;
  trainLoss: number;
  testLoss: number;
  /** Every weight, without the biases. */
  weights: number[];
  /** Hidden ReLU neurons whose weighted sum is 0 or below for every training point: they never fire. */
  deadNeurons: { first: boolean[]; second: boolean[] };
}

/**
 * Trains a 1 → hidden → hidden → 1 ReLU network with Adam on all training points at once.
 * With dropout, every point at every step gets its own random mask on both hidden layers, and
 * prediction uses every neuron; inverted dropout during training keeps the sizes right. L1 and
 * L2 penalties apply to the weights only, never the biases.
 */
export function trainSmallNetwork(
  data: { train: Point[]; test: Point[] },
  {
    dropoutRate = 0,
    l1 = 0,
    l2 = 0,
    activation = 'relu',
    startingWeights = 'random',
    hidden = 64,
    steps = 3000,
    learningRate = 0.01,
    seed = 5,
  }: TrainingSettings = {},
): TrainedNetwork {
  const rate = dropoutRate;
  const fire = activation === 'relu' ? (z: number) => Math.max(0, z) : (z: number) => z;
  const fireSlope = activation === 'relu' ? (z: number) => (z > 0 ? 1 : 0) : () => 1;
  const random = createRandom(seed);
  for (let warmUp = 0; warmUp < 10; warmUp += 1) random();
  const gaussian = () =>
    Math.sqrt(-2 * Math.log(random() + 1e-12)) * Math.cos(2 * Math.PI * random());
  const H = hidden;
  // All weights live in one array so Adam can treat them alike.
  const sizes = { w1: H, b1: H, w2: H * H, b2: H, w3: H, b3: 1 };
  const offsets: Record<keyof typeof sizes, number> = { w1: 0, b1: 0, w2: 0, b2: 0, w3: 0, b3: 0 };
  let total = 0;
  for (const key of Object.keys(sizes) as (keyof typeof sizes)[]) {
    offsets[key] = total;
    total += sizes[key];
  }
  const params = new Float64Array(total);
  for (let i = 0; i < H; i += 1) params[offsets.w1 + i] = gaussian();
  for (let i = 0; i < H * H; i += 1) params[offsets.w2 + i] = gaussian() * Math.sqrt(2 / H);
  for (let i = 0; i < H; i += 1) params[offsets.w3 + i] = gaussian() * Math.sqrt(1 / H);
  if (startingWeights !== 'random') {
    // Every weight gets the same value; biases start at 0 either way.
    for (const key of ['w1', 'w2', 'w3'] as const) {
      params.fill(startingWeights, offsets[key], offsets[key] + sizes[key]);
    }
  }
  const momentum = new Float64Array(total);
  const velocity = new Float64Array(total);
  // Inverted dropout: kept outputs are scaled up by 1 ÷ (1 − rate) during training.
  const scale = rate > 0 ? 1 / (1 - rate) : 1;

  const z1 = new Float64Array(H);
  const kept1 = new Float64Array(H);
  const z2 = new Float64Array(H);
  const kept2 = new Float64Array(H);
  const mask1 = new Float64Array(H);
  const mask2 = new Float64Array(H);
  const slopeKept2 = new Float64Array(H);
  const slopeKept1 = new Float64Array(H);

  for (let step = 1; step <= steps; step += 1) {
    const grads = new Float64Array(total);
    for (const { x, y } of data.train) {
      for (let i = 0; i < H; i += 1) {
        z1[i] = params[offsets.w1 + i]! * x + params[offsets.b1 + i]!;
        mask1[i] = random() < rate ? 0 : scale;
        kept1[i] = fire(z1[i]!) * mask1[i]!;
      }
      for (let j = 0; j < H; j += 1) {
        let sum = params[offsets.b2 + j]!;
        for (let i = 0; i < H; i += 1) sum += params[offsets.w2 + i * H + j]! * kept1[i]!;
        z2[j] = sum;
        mask2[j] = random() < rate ? 0 : scale;
        kept2[j] = fire(sum) * mask2[j]!;
      }
      let prediction = params[offsets.b3]!;
      for (let j = 0; j < H; j += 1) prediction += params[offsets.w3 + j]! * kept2[j]!;

      const error = (2 * (prediction - y)) / data.train.length;
      grads[offsets.b3] = grads[offsets.b3]! + error;
      for (let j = 0; j < H; j += 1) {
        grads[offsets.w3 + j] = grads[offsets.w3 + j]! + error * kept2[j]!;
        slopeKept2[j] = params[offsets.w3 + j]! * error * mask2[j]! * fireSlope(z2[j]!);
        grads[offsets.b2 + j] = grads[offsets.b2 + j]! + slopeKept2[j]!;
      }
      for (let i = 0; i < H; i += 1) {
        let back = 0;
        for (let j = 0; j < H; j += 1) {
          grads[offsets.w2 + i * H + j] =
            grads[offsets.w2 + i * H + j]! + slopeKept2[j]! * kept1[i]!;
          back += params[offsets.w2 + i * H + j]! * slopeKept2[j]!;
        }
        slopeKept1[i] = back * mask1[i]! * fireSlope(z1[i]!);
        grads[offsets.w1 + i] = grads[offsets.w1 + i]! + slopeKept1[i]! * x;
        grads[offsets.b1 + i] = grads[offsets.b1 + i]! + slopeKept1[i]!;
      }
    }
    if (l1 > 0 || l2 > 0) {
      for (const key of ['w1', 'w2', 'w3'] as const) {
        for (let k = offsets[key]; k < offsets[key] + sizes[key]; k += 1) {
          grads[k] = grads[k]! + 2 * l2 * params[k]! + l1 * Math.sign(params[k]!);
        }
      }
    }
    for (let k = 0; k < total; k += 1) {
      momentum[k] = 0.9 * momentum[k]! + 0.1 * grads[k]!;
      velocity[k] = 0.999 * velocity[k]! + 0.001 * grads[k]! ** 2;
      const corrected = momentum[k]! / (1 - 0.9 ** step);
      const spread = velocity[k]! / (1 - 0.999 ** step);
      params[k] = params[k]! - (learningRate * corrected) / (Math.sqrt(spread) + 1e-8);
    }
  }

  const predict = (x: number) => {
    const first = Array.from({ length: H }, (_, i) =>
      fire(params[offsets.w1 + i]! * x + params[offsets.b1 + i]!),
    );
    let output = params[offsets.b3]!;
    for (let j = 0; j < H; j += 1) {
      let sum = params[offsets.b2 + j]!;
      for (let i = 0; i < H; i += 1) sum += params[offsets.w2 + i * H + j]! * first[i]!;
      output += params[offsets.w3 + j]! * fire(sum);
    }
    return output;
  };
  const loss = (points: Point[]) =>
    points.reduce((sum, point) => sum + (predict(point.x) - point.y) ** 2, 0) / points.length;
  const weights = (['w1', 'w2', 'w3'] as const).flatMap((key) =>
    Array.from(params.subarray(offsets[key], offsets[key] + sizes[key])),
  );
  const firstDead = Array.from({ length: H }, () => true);
  const secondDead = Array.from({ length: H }, () => true);
  for (const { x } of data.train) {
    const first = Array.from(
      { length: H },
      (_, i) => params[offsets.w1 + i]! * x + params[offsets.b1 + i]!,
    );
    first.forEach((z, i) => z > 0 && (firstDead[i] = false));
    for (let j = 0; j < H; j += 1) {
      let sum = params[offsets.b2 + j]!;
      for (let i = 0; i < H; i += 1) sum += params[offsets.w2 + i * H + j]! * fire(first[i]!);
      if (sum > 0) secondDead[j] = false;
    }
  }
  return {
    predict,
    trainLoss: loss(data.train),
    testLoss: loss(data.test),
    weights,
    deadNeurons: { first: firstDead, second: secondDead },
  };
}
