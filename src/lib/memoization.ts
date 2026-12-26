/** Fibonacci with and without memoization, to count how much work saving answers avoids. */

/** fib(0) = 0, fib(1) = 1, and each next number is the sum of the two before it. */
export function fibonacci(n: number): number {
  let [previous, current] = [0, 1];
  if (n === 0) return 0;
  for (let step = 2; step <= n; step += 1) [previous, current] = [current, previous + current];
  return current;
}

/** Function calls made by plain recursion: fib(n) calls fib(n − 1) and fib(n − 2) every time. */
export function callsWithoutMemo(n: number): number {
  let [twoBefore, oneBefore] = [1, 1];
  if (n < 2) return 1;
  for (let step = 2; step <= n; step += 1)
    [twoBefore, oneBefore] = [oneBefore, twoBefore + oneBefore + 1];
  return oneBefore;
}

/**
 * Function calls with a dictionary that already holds fib(0) and fib(1). Each fib(k) is worked out
 * once and its second call is a lookup, so the count is 2n − 1.
 */
export function callsWithMemo(n: number): number {
  return n < 2 ? 1 : 2 * n - 1;
}

export type CallState = 'worked-out' | 'repeat' | 'lookup';

export interface CallNode {
  n: number;
  depth: number;
  state: CallState;
  parent: number | null;
}

/**
 * Every call in the order recursion makes it. Without memo, a call whose answer was already worked
 * out is a repeat, and so is everything under it. With memo, it is a lookup with nothing under it.
 */
export function callTree(n: number, withMemo: boolean): CallNode[] {
  const nodes: CallNode[] = [];
  const known = new Set<number>([0, 1]);
  const visit = (k: number, depth: number, parent: number | null, insideRepeat: boolean) => {
    const seenBefore = k >= 2 && known.has(k);
    let state: CallState = 'worked-out';
    if (insideRepeat || seenBefore) state = withMemo ? 'lookup' : 'repeat';
    const index = nodes.push({ n: k, depth, state, parent }) - 1;
    if (k < 2 || (withMemo && state === 'lookup')) return;
    known.add(k);
    visit(k - 1, depth + 1, index, state === 'repeat');
    visit(k - 2, depth + 1, index, state === 'repeat');
  };
  visit(n, 0, null, false);
  return nodes;
}
