import { describe, expect, it } from 'vitest';
import { formatWeight, NOTE_NETWORK, runTries, runTry } from '../src/lib/learning-demo';

describe('learning demo', () => {
  const tries = runTries([1, 2], 1, 0.5, 4);

  it('starts with the numbers worked by hand in the note', () => {
    const first = tries[0]!;
    expect(first.hiddenSums).toEqual([2.5, 0]);
    expect(first.hidden[0]).toBeCloseTo(0.92, 2);
    expect(first.hidden[1]).toBe(0.5);
    expect(first.outputSum).toBeCloseTo(0.42, 2);
    expect(first.prediction).toBeCloseTo(0.6, 2);
  });

  it('gets closer to the right answer on every try', () => {
    expect(tries.map((t) => Math.round(t.prediction * 100))).toEqual([60, 72, 79, 83]);
  });

  it('changes each weight by the measured slope of the log loss', () => {
    const loss = (weights: number[]) => {
      const network = { ...NOTE_NETWORK, weights: weights as typeof NOTE_NETWORK.weights };
      return -Math.log(runTry(network, [1, 2], 1, 0).prediction);
    };
    const tiny = 1e-6;
    NOTE_NETWORK.weights.forEach((weight, i) => {
      const moved = NOTE_NETWORK.weights.map((value, j) => (i === j ? value + tiny : value));
      const slope = (loss(moved) - loss([...NOTE_NETWORK.weights])) / tiny;
      expect(tries[0]!.after.weights[i]).toBeCloseTo(weight - 0.5 * slope, 4);
    });
  });

  it('writes weights without extra zeros', () => {
    expect([0.5, 1, 0, 1.08].map(formatWeight)).toEqual(['0.5', '1', '0', '1.08']);
  });
});
