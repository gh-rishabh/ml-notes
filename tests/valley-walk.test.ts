import { describe, expect, it } from 'vitest';
import {
  describeWalk,
  isOutside,
  keepInView,
  loss,
  START_POSITION,
  takeStep,
} from '../src/lib/valley-walk';

describe('the ball on the home page', () => {
  it('goes downhill with a small step', () => {
    const next = takeStep(START_POSITION, 0.2);
    expect(next).toBeCloseTo(-1.56);
    expect(loss(next)).toBeLessThan(loss(START_POSITION));
  });

  it('reaches the bottom in one step when the step size is 0.5', () => {
    expect(takeStep(START_POSITION, 0.5)).toBeCloseTo(0);
    expect(describeWalk(0, 1)).toBe('You reached the bottom in 1 step. Mistake: 0.00');
  });

  it('jumps out of the valley when the step is too big', () => {
    const next = takeStep(START_POSITION, 1.1);
    expect(isOutside(next)).toBe(true);
    expect(keepInView(next)).toBe(3);
    expect(describeWalk(next, 1)).toContain('Too big');
  });

  it('starts with the mistake and counts the steps', () => {
    expect(describeWalk(START_POSITION, 0)).toBe('Mistake now: 6.76');
    expect(describeWalk(1, 2)).toBe('Step 2. Mistake now: 1.00');
  });
});
