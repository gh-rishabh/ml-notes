import { describe, expect, it } from 'vitest';
import { countTrainableParameters, forwardLayer, forwardPass } from '../src/lib/forward-pass';

const smallNetwork = [
  {
    weights: [
      [0.5, -1],
      [1, 0.5],
    ],
    biases: [0, 0],
  },
  { weights: [[1], [1]], biases: [-1] },
];

describe('forward pass', () => {
  it('counts 26 trainable parameters in the 4-3-2-1 network', () => {
    expect(countTrainableParameters([4, 3, 2, 1])).toBe(26);
  });

  it('matches the small example in the notes', () => {
    const [, hidden, output] = forwardPass([1, 2], smallNetwork);
    expect(hidden![0]).toBeCloseTo(0.92, 2);
    expect(hidden![1]).toBeCloseTo(0.5, 2);
    expect(output![0]).toBeCloseTo(0.6, 2);
  });

  it('needs one weight row for each input', () => {
    expect(() => forwardLayer([1, 2, 3], smallNetwork[0]!.weights, [0, 0])).toThrow();
  });
});
