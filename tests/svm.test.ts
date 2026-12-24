import { describe, expect, it } from 'vitest';
import {
  ANIMALS,
  CHIHUAHUA,
  decisionValue,
  DELIVERIES,
  fitSoftMargin,
  fitTube,
  liftTemperature,
  marginWidth,
  measureLine,
  NEW_CAT,
  slack,
  tubeSlack,
} from '../src/lib/svm';

describe('the widest margin', () => {
  it('puts the line at 9 kg with a margin of 2 kg', () => {
    const line = fitSoftMargin(ANIMALS, 1000);
    expect(line.w1).toBeCloseTo(1, 3);
    expect(line.w2).toBeCloseTo(0, 3);
    expect(line.b).toBeCloseTo(-9, 2);
    expect(marginWidth(line)).toBeCloseTo(2, 2);
  });

  it('does not change when a kitten is removed', () => {
    const line = fitSoftMargin(ANIMALS.slice(1), 1000);
    expect(line.b).toBeCloseTo(-9, 2);
  });

  it('measures lines placed by hand', () => {
    expect(measureLine(9, 0)).toEqual({ mistakes: 0, margin: 2 });
    expect(measureLine(8.4, 0).margin).toBeCloseTo(0.8);
    expect(measureLine(11, 0).mistakes).toBe(1);
  });
});

describe('soft margin with a Chihuahua', () => {
  const group = [...ANIMALS, CHIHUAHUA];
  // The same values as SVC(kernel='linear') in sklearn.
  it.each([
    [0.01, 10.8, 8, true],
    [0.03, 9.3, 6, true],
    [0.1, 8.1, 4, true],
    [1, 3.6, 2, false],
  ])('C = %f gives a margin of %f', (c, margin, violations, isNewCatRight) => {
    const line = fitSoftMargin(group, c);
    expect(marginWidth(line)).toBeCloseTo(margin, 1);
    expect(group.filter((animal) => slack(line, animal) > 0.01)).toHaveLength(violations);
    expect(decisionValue(line, NEW_CAT) < 0).toBe(isNewCatRight);
  });
});

describe('support vector regression', () => {
  it('gives the line and slack in the notes for a tube of 5 minutes', () => {
    const line = fitTube(5);
    expect(line.w).toBeCloseTo(4, 2);
    expect(line.b).toBeCloseTo(10, 1);
    const slacks = DELIVERIES.map((order) => tubeSlack(line, 5, order));
    expect(slacks.filter((value) => value < 0.01)).toHaveLength(8);
    expect(Math.max(...slacks)).toBeCloseTo(7, 1);
  });
});

describe('kernels', () => {
  it('lifts every uncomfortable temperature above every comfortable one', () => {
    const comfortable = [20, 26].map(liftTemperature);
    const uncomfortable = [15, 30].map(liftTemperature);
    expect(comfortable).toEqual([9, 9]);
    expect(uncomfortable).toEqual([64, 49]);
  });
});
