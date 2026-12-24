import { describe, expect, it } from 'vitest';
import {
  countLeaves,
  DAYS,
  entropy,
  gini,
  growRegressionTree,
  informationGain,
  NUMBER_ROWS,
  predictWithTree,
  SALARIES,
  splitDays,
  splitNumbers,
  STEP_TEST,
  STEP_TRAINING,
  variance,
  varianceReduction,
} from '../src/lib/decision-tree';
import { rootMeanSquaredError } from '../src/lib/regression-metrics';

describe('impurity', () => {
  it('is highest for an even mix and 0 for a pure node', () => {
    expect([entropy(3, 3), gini(3, 3)]).toEqual([1, 0.5]);
    expect([entropy(3, 0), gini(3, 0)]).toEqual([0, 0]);
    expect(entropy(1, 5)).toBeCloseTo(0.65, 2);
    expect(gini(1, 5)).toBeCloseTo(0.28, 2);
  });
});

describe('will the child play outside', () => {
  it('gives the gains in the notes, so weather is the root', () => {
    expect(entropy(3, 5)).toBeCloseTo(0.954, 3);
    expect(informationGain(splitDays('isSunny'))).toBeCloseTo(0.549, 3);
    expect(informationGain(splitDays('isHomeworkDone'))).toBeCloseTo(0.348, 3);
    expect(informationGain(splitDays('isSunny'), gini)).toBeCloseTo(0.281, 3);
    expect(informationGain(splitDays('isHomeworkDone'), gini)).toBeCloseTo(0.169, 3);
  });

  it('splits the sunny days into two pure groups by homework', () => {
    const sunny = DAYS.filter((row) => row.isSunny);
    expect(informationGain(splitDays('isHomeworkDone', sunny))).toBeCloseTo(0.811, 3);
  });

  it('gives the wind example', () => {
    const wind = [
      { yes: 6, no: 2 },
      { yes: 3, no: 3 },
    ];
    expect(informationGain(wind)).toBeCloseTo(0.048, 3);
  });
});

describe('splitting on a number', () => {
  it('finds 3.6 as the best threshold', () => {
    const gains = NUMBER_ROWS.slice(0, -1).map((row) => informationGain(splitNumbers(row.value)));
    expect(gains.map((gain) => gain.toFixed(2))).toEqual([
      '0.13',
      '0.29',
      '0.02',
      '0.02',
      '0.01',
      '0.13',
    ]);
  });
});

describe('regression tree', () => {
  const heights = SALARIES.map((point) => point.y);

  it('gives the variance reductions in the notes', () => {
    expect(variance(heights)).toBeCloseTo(60.8);
    const reductions = [1, 2, 3, 4].map((cut) =>
      varianceReduction(heights.slice(0, cut), heights.slice(cut)).toFixed(1),
    );
    expect(reductions).toEqual(['25.0', '54.0', '42.7', '9.0']);
  });

  it('predicts the average of each leaf', () => {
    const tree = growRegressionTree(SALARIES, 1);
    expect(predictWithTree(tree, 2.5)).toBe(41);
    expect(predictWithTree(tree, 3)).toBe(56);
  });

  it('gives the same errors by depth as sklearn', () => {
    const errors = [1, 2, 3, 6].map((depth) => {
      const tree = growRegressionTree(STEP_TRAINING, depth);
      const error = (points: typeof STEP_TEST) =>
        rootMeanSquaredError(points.map(({ x, y }) => y - predictWithTree(tree, x))).toFixed(1);
      return `${error(STEP_TRAINING)} ${error(STEP_TEST)}`;
    });
    expect(errors).toEqual(['1.0 1.4', '0.8 1.0', '0.6 1.3', '0.0 1.4']);
    expect(countLeaves(growRegressionTree(STEP_TRAINING, 6))).toBe(15);
  });
});
