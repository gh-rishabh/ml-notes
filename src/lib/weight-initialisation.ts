/** Starting-weight formulas, and how big the signal stays as it passes through many layers. */
import { createRandom } from './ensembles';

/** LeCun normal: std = √(1 ÷ fan_in). */
export function lecunNormalStd(fanIn: number): number {
  return Math.sqrt(1 / fanIn);
}

/** Xavier / Glorot normal: std = √(2 ÷ (fan_in + fan_out)). */
export function xavierNormalStd(fanIn: number, fanOut: number): number {
  return Math.sqrt(2 / (fanIn + fanOut));
}

/** Xavier / Glorot uniform: weights between −limit and +limit, limit = √(6 ÷ (fan_in + fan_out)). */
export function xavierUniformLimit(fanIn: number, fanOut: number): number {
  return Math.sqrt(6 / (fanIn + fanOut));
}

/** He normal: std = √(2 ÷ fan_in). */
export function heNormalStd(fanIn: number): number {
  return Math.sqrt(2 / fanIn);
}

/** He uniform: weights between −limit and +limit, limit = √(6 ÷ fan_in). */
export function heUniformLimit(fanIn: number): number {
  return Math.sqrt(6 / fanIn);
}

export type StartingScheme = 'small' | 'large' | 'xavier' | 'he';
export type SignalActivation = 'tanh' | 'relu';

/** The spread (std) of each scheme's weights for a layer with `width` inputs and outputs. */
export function schemeStd(scheme: StartingScheme, width: number): number {
  if (scheme === 'small') return 0.01;
  if (scheme === 'large') return 1;
  if (scheme === 'xavier') return xavierNormalStd(width, width);
  return heNormalStd(width);
}

/**
 * Sends random inputs through `layers` dense layers of `width` neurons with no training, and
 * reports the spread of the outputs after each layer, and the share of tanh outputs stuck near ±1.
 */
export function signalSpread(
  scheme: StartingScheme,
  activation: SignalActivation,
  { width = 100, layers = 6, samples = 200, seed = 11 } = {},
): { spreads: number[]; saturated: number[] } {
  const random = createRandom(seed);
  for (let warmUp = 0; warmUp < 10; warmUp += 1) random();
  const gaussian = () =>
    Math.sqrt(-2 * Math.log(random() + 1e-12)) * Math.cos(2 * Math.PI * random());
  const fire = activation === 'tanh' ? Math.tanh : (z: number) => Math.max(0, z);
  const std = schemeStd(scheme, width);
  let rows = Array.from({ length: samples }, () => Float64Array.from({ length: width }, gaussian));
  const spreads: number[] = [];
  const saturated: number[] = [];
  for (let layer = 0; layer < layers; layer += 1) {
    const weights = Float64Array.from({ length: width * width }, () => gaussian() * std);
    rows = rows.map((row) => {
      const next = new Float64Array(width);
      for (let out = 0; out < width; out += 1) {
        let sum = 0;
        for (let input = 0; input < width; input += 1)
          sum += row[input]! * weights[input * width + out]!;
        next[out] = fire(sum);
      }
      return next;
    });
    const values = rows.flatMap((row) => Array.from(row));
    const mean = values.reduce((total, value) => total + value, 0) / values.length;
    spreads.push(
      Math.sqrt(values.reduce((total, value) => total + (value - mean) ** 2, 0) / values.length),
    );
    saturated.push(values.filter((value) => Math.abs(value) > 0.99).length / values.length);
  }
  return { spreads, saturated };
}
