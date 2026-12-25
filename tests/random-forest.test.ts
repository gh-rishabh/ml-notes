import { describe, expect, it } from 'vitest';
import { createRandom } from '../src/lib/ensembles';
import {
  askTree,
  countPassVotes,
  forestVariance,
  leftOutShare,
  pickFeatures,
  STUDENT_SAMPLES,
  STUDENT_TREES,
  STUDENTS,
} from '../src/lib/random-forest';

describe('student forest', () => {
  it('has trees that are right about every student in their own sample', () => {
    STUDENT_TREES.forEach((tree, index) => {
      for (const row of STUDENT_SAMPLES[index]!) {
        const student = STUDENTS[row - 1]!;
        expect(askTree(tree, student).isPass).toBe(student.isPass);
      }
    });
  });

  it('gets all six students right by majority vote, though no single tree does', () => {
    expect(STUDENTS.map((student) => countPassVotes(student) >= 2)).toEqual(
      STUDENTS.map(({ isPass }) => isPass),
    );
    const rightCounts = STUDENT_TREES.map(
      (tree) =>
        STUDENTS.filter((student) => askTree(tree, student).isPass === student.isPass).length,
    );
    expect(rightCounts).toEqual([5, 5, 5]);
  });

  it('passes the new student 2 to 1', () => {
    const student = { study: 'High', attendance: 'Low', sleep: 'Good' } as const;
    expect(STUDENT_TREES.map((tree) => askTree(tree, student).isPass)).toEqual([true, true, false]);
  });
});

describe('random rows and features', () => {
  it('leaves out about 36.8% of many rows, and 34.4% of 8 rows', () => {
    expect(leftOutShare(1000)).toBeCloseTo(0.368, 3);
    expect(leftOutShare(8)).toBeCloseTo(0.344, 3);
  });

  it('picks different features', () => {
    const picked = pickFeatures(5, 2, createRandom(3));
    expect(new Set(picked).size).toBe(2);
    expect(picked.every((feature) => feature >= 0 && feature < 5)).toBe(true);
  });
});

describe('forest variance', () => {
  const total = (trees: number, correlation: number) => {
    const { shared, shrinking } = forestVariance(trees, correlation);
    return Math.round((shared + shrinking) * 100);
  };

  it('gives the numbers in the notes', () => {
    expect([total(1, 0.6), total(100, 0.6), total(100, 0.2), total(500, 0.6)]).toEqual([
      100, 60, 21, 60,
    ]);
  });
});
