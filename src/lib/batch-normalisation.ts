/** Batch normalisation: the maths for one neuron, and a small network trained with and without it. */
import { createRandom } from './ensembles';

/** Keras's defaults. */
export const BATCH_NORM_EPSILON = 0.001;
export const BATCH_NORM_MOMENTUM = 0.99;

export interface NormalisedBatch {
  mean: number;
  variance: number;
  standardDeviation: number;
  centred: number[];
  normalised: number[];
  scaled: number[];
  output: number[];
}

/** One neuron's values for a batch: centre, divide by the spread, then scale by γ and shift by β. */
export function normaliseBatch(
  values: number[],
  gamma = 1,
  beta = 0,
  epsilon = BATCH_NORM_EPSILON,
): NormalisedBatch {
  const mean = values.reduce((total, value) => total + value, 0) / values.length;
  const variance = values.reduce((total, value) => total + (value - mean) ** 2, 0) / values.length;
  const divisor = Math.sqrt(variance + epsilon);
  const centred = values.map((value) => value - mean);
  const normalised = centred.map((value) => value / divisor);
  const scaled = normalised.map((value) => gamma * value);
  return {
    mean,
    variance,
    standardDeviation: Math.sqrt(variance),
    centred,
    normalised,
    scaled,
    output: scaled.map((value) => value + beta),
  };
}

/** The running average kept for test time: new = momentum × old + (1 − momentum) × batch value. */
export function runningAverages(batchValues: number[], momentum: number, start = 0): number[] {
  let average = start;
  return batchValues.map((value) => (average = momentum * average + (1 - momentum) * value));
}

/** Parameters a batch normalisation layer adds: γ and β are learned, the two running averages are not. */
export function batchNormParameterCount(units: number) {
  return { trainable: 2 * units, nonTrainable: 2 * units, total: 4 * units };
}

export interface LabelledPoint {
  x: number;
  y: number;
  label: 0 | 1;
}

/** Two noisy rings around the same centre: an inner ring (label 1) and an outer ring (label 0). */
export function makeCirclesSample(seed = 3, count = 400, noise = 0.1) {
  const random = createRandom(seed);
  for (let warmUp = 0; warmUp < 10; warmUp += 1) random();
  const gaussian = () =>
    Math.sqrt(-2 * Math.log(random() + 1e-12)) * Math.cos(2 * Math.PI * random());
  const make = (size: number): LabelledPoint[] =>
    Array.from({ length: size }, (_, index) => {
      const label = (index % 2) as 0 | 1;
      const radius = label === 1 ? 0.5 : 1;
      const angle = 2 * Math.PI * random();
      return {
        x: radius * Math.cos(angle) + noise * gaussian(),
        y: radius * Math.sin(angle) + noise * gaussian(),
        label,
      };
    });
  return { train: make(count), test: make(count / 2) };
}

export interface CircleTrainingSettings {
  batchNorm: boolean;
  learningRate?: number;
  epochs?: number;
  batchSize?: number;
  hidden?: number;
  seed?: number;
}

export interface CircleTrainingResult {
  /** Test accuracy after each epoch (0 to 1). */
  testAccuracy: number[];
  trainLoss: number[];
  /** For the first neuron of the second hidden layer: its z mean in each batch, and the running mean of it. */
  batchMeans: number[];
  runningMeans: number[];
  parameters: { trainable: number; nonTrainable: number };
}

type Matrix = number[][];

/**
 * A 2 → hidden → hidden → 1 network with ReLU and a sigmoid output, trained by mini-batch gradient
 * descent on log loss. With batchNorm, each hidden layer's z is normalised before ReLU, as in the
 * original paper, and test predictions use the running averages, as Keras does.
 */
export function trainCircleClassifier(
  data: { train: LabelledPoint[]; test: LabelledPoint[] },
  {
    batchNorm,
    learningRate = 0.1,
    epochs = 40,
    batchSize = 32,
    hidden = 8,
    seed = 7,
  }: CircleTrainingSettings,
): CircleTrainingResult {
  const random = createRandom(seed);
  for (let warmUp = 0; warmUp < 10; warmUp += 1) random();
  // Glorot uniform, the Keras default.
  const glorot = (inputs: number, outputs: number): Matrix => {
    const limit = Math.sqrt(6 / (inputs + outputs));
    return Array.from({ length: inputs }, () =>
      Array.from({ length: outputs }, () => (2 * random() - 1) * limit),
    );
  };
  const sizes = [2, hidden, hidden, 1];
  const weights = [0, 1, 2].map((layer) => glorot(sizes[layer]!, sizes[layer + 1]!));
  const biases = [0, 1, 2].map((layer) => new Array<number>(sizes[layer + 1]!).fill(0));
  const gammas = [0, 1].map(() => new Array<number>(hidden).fill(1));
  const betas = [0, 1].map(() => new Array<number>(hidden).fill(0));
  const runningMean = [0, 1].map(() => new Array<number>(hidden).fill(0));
  const runningVariance = [0, 1].map(() => new Array<number>(hidden).fill(1));

  const multiply = (rows: Matrix, matrix: Matrix, bias: number[]): Matrix =>
    rows.map((row) =>
      bias.map((value, out) =>
        row.reduce((sum, input, index) => sum + input * matrix[index]![out]!, value),
      ),
    );
  const sigmoid = (value: number) => 1 / (1 + Math.exp(-value));

  /** Runs the network. In training mode it uses the batch's statistics and returns what backprop needs. */
  const forward = (rows: Matrix, training: boolean) => {
    const caches: {
      input: Matrix;
      normalised: Matrix;
      inverseSpread: number[];
      preActivation: Matrix;
    }[] = [];
    let activations = rows;
    for (let layer = 0; layer < 2; layer += 1) {
      const z = multiply(activations, weights[layer]!, biases[layer]!);
      let normalised = z;
      let inverseSpread: number[] = [];
      let preActivation = z;
      if (batchNorm) {
        const count = z.length;
        const means = gammas[layer]!.map(
          (_, unit) => z.reduce((sum, row) => sum + row[unit]!, 0) / count,
        );
        const variances = means.map(
          (mean, unit) => z.reduce((sum, row) => sum + (row[unit]! - mean) ** 2, 0) / count,
        );
        const useMeans = training ? means : runningMean[layer]!;
        const useVariances = training ? variances : runningVariance[layer]!;
        inverseSpread = useVariances.map(
          (variance) => 1 / Math.sqrt(variance + BATCH_NORM_EPSILON),
        );
        normalised = z.map((row) =>
          row.map((value, unit) => (value - useMeans[unit]!) * inverseSpread[unit]!),
        );
        preActivation = normalised.map((row) =>
          row.map((value, unit) => gammas[layer]![unit]! * value + betas[layer]![unit]!),
        );
        if (training) {
          means.forEach((mean, unit) => {
            runningMean[layer]![unit] =
              BATCH_NORM_MOMENTUM * runningMean[layer]![unit]! + (1 - BATCH_NORM_MOMENTUM) * mean;
            runningVariance[layer]![unit] =
              BATCH_NORM_MOMENTUM * runningVariance[layer]![unit]! +
              (1 - BATCH_NORM_MOMENTUM) * variances[unit]!;
          });
          if (layer === 1) batchMeans.push(means[0]!);
          if (layer === 1) runningMeans.push(runningMean[1]![0]!);
        }
      } else if (training && layer === 1) {
        batchMeans.push(z.reduce((sum, row) => sum + row[0]!, 0) / z.length);
      }
      caches.push({ input: activations, normalised, inverseSpread, preActivation });
      activations = preActivation.map((row) => row.map((value) => Math.max(0, value)));
    }
    const outputs = multiply(activations, weights[2]!, biases[2]!).map((row) => sigmoid(row[0]!));
    return { caches, lastHidden: activations, outputs };
  };

  const batchMeans: number[] = [];
  const runningMeans: number[] = [];
  const testAccuracy: number[] = [];
  const trainLoss: number[] = [];
  const order = data.train.map((_, index) => index);

  for (let epoch = 0; epoch < epochs; epoch += 1) {
    for (let index = order.length - 1; index > 0; index -= 1) {
      const swap = Math.floor(random() * (index + 1));
      [order[index], order[swap]] = [order[swap]!, order[index]!];
    }
    for (let start = 0; start < order.length; start += batchSize) {
      const batch = order.slice(start, start + batchSize).map((index) => data.train[index]!);
      const count = batch.length;
      const { caches, lastHidden, outputs } = forward(
        batch.map((point) => [point.x, point.y]),
        true,
      );
      // Log loss with a sigmoid output: the gradient at the output sum is prediction − label.
      let delta: Matrix = outputs.map((output, row) => [(output - batch[row]!.label) / count]);
      let input = lastHidden;
      for (let layer = 2; layer >= 0; layer -= 1) {
        const matrix = weights[layer]!;
        const back: Matrix = input.map((_, row) =>
          matrix.map((weightsFrom) =>
            weightsFrom.reduce((sum, weight, out) => sum + weight * delta[row]![out]!, 0),
          ),
        );
        matrix.forEach((weightsFrom, from) =>
          weightsFrom.forEach((_, out) => {
            weightsFrom[out]! -=
              learningRate *
              input.reduce((sum, row, index) => sum + row[from]! * delta[index]![out]!, 0);
          }),
        );
        biases[layer]!.forEach((_, out) => {
          biases[layer]![out]! -= learningRate * delta.reduce((sum, row) => sum + row[out]!, 0);
        });
        if (layer === 0) break;
        // Back through ReLU, then through batch normalisation if it is on.
        const cache = caches[layer - 1]!;
        let gradient = back.map((row, index) =>
          row.map((value, unit) => (cache.preActivation[index]![unit]! > 0 ? value : 0)),
        );
        if (batchNorm) {
          const gamma = gammas[layer - 1]!;
          const beta = betas[layer - 1]!;
          const sums = gamma.map((_, unit) => gradient.reduce((sum, row) => sum + row[unit]!, 0));
          const products = gamma.map((_, unit) =>
            gradient.reduce(
              (sum, row, index) => sum + row[unit]! * cache.normalised[index]![unit]!,
              0,
            ),
          );
          gradient = gradient.map((row, index) =>
            row.map(
              (value, unit) =>
                ((gamma[unit]! * cache.inverseSpread[unit]!) / count) *
                (count * value - sums[unit]! - cache.normalised[index]![unit]! * products[unit]!),
            ),
          );
          gamma.forEach((_, unit) => {
            gamma[unit]! -= learningRate * products[unit]!;
            beta[unit]! -= learningRate * sums[unit]!;
          });
        }
        delta = gradient;
        input = cache.input;
      }
    }
    const score = (points: LabelledPoint[]) =>
      forward(
        points.map((point) => [point.x, point.y]),
        false,
      ).outputs;
    const testOutputs = score(data.test);
    testAccuracy.push(
      testOutputs.filter((output, index) => (output > 0.5 ? 1 : 0) === data.test[index]!.label)
        .length / data.test.length,
    );
    const trainOutputs = score(data.train);
    trainLoss.push(
      -trainOutputs.reduce((sum, output, index) => {
        const clipped = Math.min(1 - 1e-7, Math.max(1e-7, output));
        return sum + (data.train[index]!.label === 1 ? Math.log(clipped) : Math.log(1 - clipped));
      }, 0) / data.train.length,
    );
  }

  const plain = 2 * hidden + hidden + hidden * hidden + hidden + hidden + 1;
  return {
    testAccuracy,
    trainLoss,
    batchMeans,
    runningMeans,
    parameters: batchNorm
      ? {
          trainable: plain + 2 * batchNormParameterCount(hidden).trainable,
          nonTrainable: 2 * batchNormParameterCount(hidden).nonTrainable,
        }
      : { trainable: plain, nonTrainable: 0 },
  };
}
