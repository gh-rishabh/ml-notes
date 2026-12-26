/**
 * Dropout: switching off random neurons during training. Includes a small, real experiment that
 * trains the same network with different dropout rates on noisy sample data.
 */
import { createRandom } from './ensembles';
import {
  makeNoisyLineSample,
  trainSmallNetwork,
  type Point,
  type TrainedNetwork,
  type TrainingSettings,
} from './small-network';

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

/** The noisy sample points used by the dropout experiment. */
export const makeDropoutSample = makeNoisyLineSample;

/** Trains the small network with a dropout rate. */
export function trainWithDropout(
  data: { train: Point[]; test: Point[] },
  rate: number,
  settings: Omit<TrainingSettings, 'dropoutRate'> = {},
): TrainedNetwork {
  return trainSmallNetwork(data, { ...settings, dropoutRate: rate });
}
