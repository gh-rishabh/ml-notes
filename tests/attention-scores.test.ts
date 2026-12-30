import { describe, expect, it } from 'vitest';
import {
  CURRENT_DECODER_STATE,
  PREVIOUS_DECODER_STATE,
  additiveScores,
  attend,
  dotScores,
  generalScores,
  scorerParameters,
} from '../src/lib/attention-scores';

const rounded = (values: number[]) => values.map((value) => Number(value.toFixed(2)));

describe('additiveScores', () => {
  const result = additiveScores(PREVIOUS_DECODER_STATE);

  it('joins the decoder state with each encoder state into 8 numbers', () => {
    expect(result.joined).toHaveLength(4);
    result.joined.forEach((row) => expect(row).toHaveLength(8));
    expect(result.joined[0]!.slice(0, 4)).toEqual(PREVIOUS_DECODER_STATE);
  });

  it('gives 3 hidden values between −1 and 1 and one score per word', () => {
    result.hidden.forEach((units) => {
      expect(units).toHaveLength(3);
      units.forEach((value) => expect(Math.abs(value)).toBeLessThan(1));
    });
    expect(result.scores).toHaveLength(4);
  });
});

describe('dotScores', () => {
  it('multiplies number by number and adds', () => {
    expect(rounded(dotScores(CURRENT_DECODER_STATE))).toEqual([-0.39, -0.81, 0.25, 1.75]);
  });

  it('puts most attention on lights for the current state', () => {
    const { weights } = attend(dotScores(CURRENT_DECODER_STATE));
    expect(weights.indexOf(Math.max(...weights))).toBe(3);
    expect(weights.reduce((sum, value) => sum + value, 0)).toBeCloseTo(1);
  });
});

describe('generalScores', () => {
  it('matches the dot product when the matrix is the identity', () => {
    const identity = [0, 1, 2, 3].map((row) =>
      [0, 1, 2, 3].map((column) => (row === column ? 1 : 0)),
    );
    expect(rounded(generalScores(CURRENT_DECODER_STATE, identity))).toEqual(
      rounded(dotScores(CURRENT_DECODER_STATE)),
    );
  });
});

describe('scorerParameters', () => {
  it('counts the small example: 8 × 3 + 3 + 3 = 30', () => {
    expect(scorerParameters(4, 3)).toEqual({ additive: 30, general: 16, dot: 0 });
  });

  it('grows large for paper-sized states', () => {
    expect(scorerParameters(1000, 1000).additive).toBe(2002000);
  });
});
