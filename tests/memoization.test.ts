import { describe, expect, it } from 'vitest';
import { callTree, callsWithMemo, callsWithoutMemo, fibonacci } from '../src/lib/memoization';

describe('fibonacci', () => {
  it('starts 0, 1, 1, 2, 3, 5', () => {
    expect([0, 1, 2, 3, 4, 5].map(fibonacci)).toEqual([0, 1, 1, 2, 3, 5]);
  });
});

describe('call counts', () => {
  it('plain recursion makes 15 calls for fib(5) and 48 million for fib(36)', () => {
    expect(callsWithoutMemo(5)).toBe(15);
    expect(callsWithoutMemo(36)).toBe(48_315_633);
  });

  it('memoization makes 2n − 1 calls', () => {
    expect(callsWithMemo(5)).toBe(9);
    expect(callsWithMemo(36)).toBe(71);
  });
});

describe('call tree of fib(5)', () => {
  it('without memo has 15 calls, and fib(3) is repeated once', () => {
    const tree = callTree(5, false);
    expect(tree).toHaveLength(15);
    expect(tree.filter((node) => node.n === 3 && node.state === 'repeat')).toHaveLength(1);
  });

  it('with memo has 9 calls, and the repeats become lookups', () => {
    const tree = callTree(5, true);
    expect(tree).toHaveLength(9);
    expect(tree.filter((node) => node.state === 'repeat')).toHaveLength(0);
    expect(tree.filter((node) => node.state === 'lookup').map((node) => node.n)).toEqual([2, 3]);
  });
});
