import { describe, expect, it } from 'vitest';
import { blameLeft, blamePaths } from '../src/lib/blame-paths';

describe('blame paths', () => {
  it('gives the output weight one path that crosses no memory links', () => {
    expect(blamePaths('output', 3)).toEqual([{ step: 3, linksBack: 0 }]);
  });

  it('gives the input weight one path per word, the first word furthest back', () => {
    expect(blamePaths('input', 3)).toEqual([
      { step: 3, linksBack: 0 },
      { step: 2, linksBack: 1 },
      { step: 1, linksBack: 2 },
    ]);
    expect(blamePaths('input', 100).length).toBe(100);
  });

  it('gives the memory weight no path at step 1, where the memory is all zeros', () => {
    expect(blamePaths('recurrent', 3).map((path) => path.step)).toEqual([3, 2]);
  });
});

describe('blame left after many links', () => {
  it('shrinks when each link keeps less than all of it', () => {
    expect(blameLeft(10, 0.5)).toBeCloseTo(0.000977, 6);
  });

  it('stays the same when each link keeps all of it, and grows when it keeps more', () => {
    expect(blameLeft(10, 1)).toBe(1);
    expect(blameLeft(10, 1.5)).toBeCloseTo(57.67, 2);
  });
});
