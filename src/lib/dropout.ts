/**
 * Dropout: switching off random neurons during training. Includes a small, real experiment that
 * trains the same network with different dropout rates on noisy sample data.
 */
import { createRandom } from './ensembles';

/** One true/false per neuron: true means the neuron is switched off for this step. */
export function dropoutMask(neurons: number, rate: number, random: () => number): boolean[] {
  return Array.from({ length: neurons }, () => random() < rate);
}

/** Every neuron that can be switched off is either on or off, so n of them give 2ⁿ sub-networks. */
export function subNetworkCount(neurons: number): number {
  return 2 ** neurons;
}

/** The original method: at test time every weight is multiplied by the share of steps it was on. */
export function testTimeWeight(weight: number, rate: number): number {
  return weight * (1 - rate);
}

/** Keras's method, inverted dropout: during training the kept outputs are scaled up instead. */
export function invertedDropoutScale(rate: number): number {
  return 1 / (1 - rate);
}

export interface Point {
  x: number;
  y: number;
}

/** Noisy points around the straight line y = 0.6x: a few to train on, more to test on. */
export function makeDropoutSample(seed = 11): { train: Point[]; test: Point[] } {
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

export interface TrainingSettings {
  hidden?: number;
  steps?: number;
  learningRate?: number;
  seed?: number;
}

export interface TrainedNetwork {
  predict: (x: number) => number;
  trainLoss: number;
  testLoss: number;
}

/**
 * Trains a 1 → hidden → hidden → 1 ReLU network with Adam on all training points at once.
 * Every point at every step gets its own random dropout mask on both hidden layers. Prediction
 * uses every neuron; inverted dropout during training keeps the sizes right.
 */
export function trainWithDropout(
  data: { train: Point[]; test: Point[] },
  rate: number,
  { hidden = 64, steps = 3000, learningRate = 0.01, seed = 5 }: TrainingSettings = {},
): TrainedNetwork {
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
  const momentum = new Float64Array(total);
  const velocity = new Float64Array(total);
  const scale = rate > 0 ? invertedDropoutScale(rate) : 1;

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
        kept1[i] = Math.max(0, z1[i]!) * mask1[i]!;
      }
      for (let j = 0; j < H; j += 1) {
        let sum = params[offsets.b2 + j]!;
        for (let i = 0; i < H; i += 1) sum += params[offsets.w2 + i * H + j]! * kept1[i]!;
        z2[j] = sum;
        mask2[j] = random() < rate ? 0 : scale;
        kept2[j] = Math.max(0, sum) * mask2[j]!;
      }
      let prediction = params[offsets.b3]!;
      for (let j = 0; j < H; j += 1) prediction += params[offsets.w3 + j]! * kept2[j]!;

      const error = (2 * (prediction - y)) / data.train.length;
      grads[offsets.b3] = grads[offsets.b3]! + error;
      for (let j = 0; j < H; j += 1) {
        grads[offsets.w3 + j] = grads[offsets.w3 + j]! + error * kept2[j]!;
        slopeKept2[j] = params[offsets.w3 + j]! * error * mask2[j]! * (z2[j]! > 0 ? 1 : 0);
        grads[offsets.b2 + j] = grads[offsets.b2 + j]! + slopeKept2[j]!;
      }
      for (let i = 0; i < H; i += 1) {
        let back = 0;
        for (let j = 0; j < H; j += 1) {
          grads[offsets.w2 + i * H + j] =
            grads[offsets.w2 + i * H + j]! + slopeKept2[j]! * kept1[i]!;
          back += params[offsets.w2 + i * H + j]! * slopeKept2[j]!;
        }
        slopeKept1[i] = back * mask1[i]! * (z1[i]! > 0 ? 1 : 0);
        grads[offsets.w1 + i] = grads[offsets.w1 + i]! + slopeKept1[i]! * x;
        grads[offsets.b1 + i] = grads[offsets.b1 + i]! + slopeKept1[i]!;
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
      Math.max(0, params[offsets.w1 + i]! * x + params[offsets.b1 + i]!),
    );
    let output = params[offsets.b3]!;
    for (let j = 0; j < H; j += 1) {
      let sum = params[offsets.b2 + j]!;
      for (let i = 0; i < H; i += 1) sum += params[offsets.w2 + i * H + j]! * first[i]!;
      output += params[offsets.w3 + j]! * Math.max(0, sum);
    }
    return output;
  };
  const loss = (points: Point[]) =>
    points.reduce((sum, point) => sum + (predict(point.x) - point.y) ** 2, 0) / points.length;
  return { predict, trainLoss: loss(data.train), testLoss: loss(data.test) };
}
