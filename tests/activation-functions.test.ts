import { describe, expect, it } from 'vitest';
import { ACTIVATIONS, linearLayer, SELU_ALPHA, SELU_LAMBDA } from '../src/lib/activation-functions';
import { createRandom } from '../src/lib/ensembles';

describe('values', () => {
  it('match the formulas', () => {
    expect(ACTIVATIONS.sigmoid!.value(0)).toBe(0.5);
    expect(ACTIVATIONS.tanh!.value(0)).toBe(0);
    expect(ACTIVATIONS.relu!.value(-3)).toBe(0);
    expect(ACTIVATIONS.leakyRelu!.value(-3)).toBeCloseTo(-0.03);
    expect(ACTIVATIONS.elu!.value(-50)).toBeCloseTo(-1);
    expect(ACTIVATIONS.selu!.value(-50)).toBeCloseTo(-SELU_LAMBDA * SELU_ALPHA);
  });

  it('slopes: sigmoid at most 0.25, tanh at most 1', () => {
    expect(ACTIVATIONS.sigmoid!.slope(0)).toBeCloseTo(0.25);
    expect(ACTIVATIONS.tanh!.slope(0)).toBeCloseTo(1);
    expect(ACTIVATIONS.sigmoid!.slope(6)).toBeLessThan(0.003);
  });

  it('every slope matches a numeric slope away from 0', () => {
    for (const activation of Object.values(ACTIVATIONS)) {
      for (const z of [-2.5, -0.7, 0.4, 1.9]) {
        const numeric = (activation.value(z + 1e-5) - activation.value(z - 1e-5)) / 2e-5;
        expect(activation.slope(z)).toBeCloseTo(numeric, 4);
      }
    }
  });

  it('ELU is smooth at 0 only when α = 1', () => {
    expect(ACTIVATIONS.elu!.slope(-1e-9, 1)).toBeCloseTo(1);
    expect(ACTIVATIONS.elu!.slope(-1e-9, 0.3)).toBeCloseTo(0.3);
  });
});

describe('why activations are needed', () => {
  it('two layers with no activation equal one layer', () => {
    const first = linearLayer(
      [
        [2, -1],
        [0.5, 3],
      ],
      [1, -2],
      [4, 5],
    );
    const twice = linearLayer([[1, 2]], [0.5], first);
    // The same as one layer with weights [1, 2]·W1 and bias [1, 2]·b1 + 0.5.
    const once = linearLayer([[1 * 2 + 2 * 0.5, 1 * -1 + 2 * 3]], [1 * 1 + 2 * -2 + 0.5], [4, 5]);
    expect(twice[0]).toBeCloseTo(once[0]!);
  });
});

describe('SELU self-normalises', () => {
  it('keeps a mean near 0 and a spread near 1 through 8 layers, with LeCun-normal weights', () => {
    const random = createRandom(17);
    const gaussian = () =>
      Math.sqrt(-2 * Math.log(random() + 1e-12)) * Math.cos(2 * Math.PI * random());
    const width = 100;
    let rows = Array.from({ length: 300 }, () => Array.from({ length: width }, gaussian));
    for (let layer = 0; layer < 8; layer += 1) {
      const weights = Array.from({ length: width }, () =>
        Array.from({ length: width }, () => gaussian() / Math.sqrt(width)),
      );
      const bias = Array(width).fill(0);
      rows = rows.map((row) =>
        linearLayer(weights, bias, row).map((z) => ACTIVATIONS.selu!.value(z)),
      );
    }
    const values = rows.flat();
    const mean = values.reduce((sum, value) => sum + value, 0) / values.length;
    const spread = Math.sqrt(
      values.reduce((sum, value) => sum + (value - mean) ** 2, 0) / values.length,
    );
    expect(Math.abs(mean)).toBeLessThan(0.15);
    expect(spread).toBeGreaterThan(0.85);
    expect(spread).toBeLessThan(1.15);
  });
});
