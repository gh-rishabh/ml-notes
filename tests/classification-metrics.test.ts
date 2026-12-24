import { describe, expect, it } from 'vitest';
import {
  accuracy,
  areaUnderCurve,
  falsePositiveRate,
  fBeta,
  MANGO_ROC_CURVE,
  MANGO_THRESHOLDS,
  precision,
  recall,
  RIPE_SCORES,
  rocPointAt,
  shareOfPairsWon,
  TEN_MANGO_CURVE,
  UNRIPE_SCORES,
} from '../src/lib/classification-metrics';

const middle = MANGO_THRESHOLDS[2]!.counts;

describe('the mango machine', () => {
  it('gives the scores in the notes', () => {
    expect(middle).toEqual({
      truePositives: 25,
      falsePositives: 15,
      falseNegatives: 5,
      trueNegatives: 55,
    });
    expect(accuracy(middle)).toBeCloseTo(0.8);
    expect(precision(middle)).toBeCloseTo(0.625);
    expect(recall(middle)).toBeCloseTo(0.83, 2);
    expect([0.5, 1, 2].map((beta) => fBeta(middle, beta).toFixed(2))).toEqual([
      '0.66',
      '0.71',
      '0.78',
    ]);
  });

  it('picks the thresholds named in the notes for each beta', () => {
    const best = (beta: number) =>
      MANGO_THRESHOLDS.reduce((a, b) => (fBeta(b.counts, beta) > fBeta(a.counts, beta) ? b : a))
        .threshold;
    expect([0.5, 1, 2].map(best)).toEqual([0.7, 0.5, 0.5]);
  });

  it('gives the ROC table and the area in the notes', () => {
    const rows = MANGO_THRESHOLDS.map(
      ({ counts }) =>
        `${Math.round(100 * recall(counts))} ${Math.round(100 * falsePositiveRate(counts))}`,
    );
    expect(rows).toEqual(['100 90', '93 50', '83 21', '67 10', '40 3']);
    expect(areaUnderCurve(MANGO_ROC_CURVE)).toBeCloseTo(0.87, 2);
  });
});

describe('ten mangoes', () => {
  it('gives the same AUC from the area and from the pairs', () => {
    expect(areaUnderCurve(TEN_MANGO_CURVE)).toBeCloseTo(0.88);
    expect(shareOfPairsWon(RIPE_SCORES, UNRIPE_SCORES)).toBeCloseTo(22 / 25);
  });

  it('catches 4 of 5 ripe and lets in 1 of 5 unripe at 0.5', () => {
    expect(rocPointAt(0.5)).toEqual({ truePositiveRate: 0.8, falsePositiveRate: 0.2 });
  });
});
