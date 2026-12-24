import { describe, expect, it } from 'vitest';
import { countVotes, euclideanDistance, findNearest, manhattanDistance } from '../src/lib/knn';
import {
  BALL_TREE,
  buildKdTree,
  KD_POINTS,
  searchBallTree,
  searchKdTree,
} from '../src/lib/search-trees';

describe('the fruit stall', () => {
  it('changes its answer with K, as in the notes', () => {
    const fruit = { x: 5, y: 5 };
    expect(countVotes(fruit, 1)).toEqual({ apples: 0, oranges: 1 });
    expect(countVotes(fruit, 3)).toEqual({ apples: 1, oranges: 2 });
    expect(countVotes(fruit, 5)).toEqual({ apples: 3, oranges: 2 });
  });

  it('calls a clear orange an apple when K is too big', () => {
    expect(countVotes({ x: 8, y: 4 }, 5)).toEqual({ apples: 0, oranges: 5 });
    expect(countVotes({ x: 8, y: 4 }, 15)).toEqual({ apples: 8, oranges: 7 });
  });
});

describe('distances', () => {
  it('gives the values in the notes', () => {
    const [a, b] = [
      { x: 1, y: 2 },
      { x: 4, y: 6 },
    ];
    expect(euclideanDistance(a, b)).toBe(5);
    expect(manhattanDistance(a, b)).toBe(7);
  });
});

// Every target on a grid, to compare the trees with checking every point.
const targets = Array.from({ length: 21 * 17 }, (_, i) => ({
  x: (i % 21) / 2 + 0.13,
  y: Math.floor(i / 21) / 2 + 0.07,
}));

describe('KD tree', () => {
  const tree = buildKdTree(KD_POINTS)!;

  it('splits at the points in the notes', () => {
    expect(tree.point).toEqual({ x: 7, y: 2 });
    expect(tree.left!.point).toEqual({ x: 5, y: 4 });
    expect(tree.right!.point).toEqual({ x: 9, y: 6 });
  });

  it('finds (4, 7) for Q = (3, 6) after 3 of 6 points', () => {
    const result = searchKdTree(tree, { x: 3, y: 6 });
    expect(result.nearest).toEqual({ x: 4, y: 7 });
    expect(result.distance).toBeCloseTo(1.41, 2);
    expect(result.checked).toEqual([
      { x: 7, y: 2 },
      { x: 5, y: 4 },
      { x: 4, y: 7 },
    ]);
  });

  it('always agrees with checking every point', () => {
    for (const target of targets) {
      const [nearest] = findNearest(KD_POINTS, target, 1);
      expect(searchKdTree(tree, target).distance).toBeCloseTo(euclideanDistance(nearest!, target));
    }
  });
});

describe('ball tree', () => {
  it('skips G6 and G2 for a point near 1 and 2', () => {
    const result = searchBallTree(BALL_TREE, { x: 2, y: 6.5 });
    expect(result.nearest.number).toBe(1);
    expect(result.checked.map((point) => point.number)).toEqual([1, 2]);
    expect(result.skipped).toEqual(['G2', 'G6']);
  });

  it('always agrees with checking every point', () => {
    for (const target of targets) {
      const [nearest] = findNearest(BALL_TREE.points, target, 1);
      expect(searchBallTree(BALL_TREE, target).distance).toBeCloseTo(
        euclideanDistance(nearest!, target),
      );
    }
  });
});
