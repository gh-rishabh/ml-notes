import { describe, expect, it } from 'vitest';
import { furthestPastMinimum, momentumSteps, settledFrom } from '../src/lib/momentum-steps';

describe('momentum and NAG on L = ½w², from w = −4', () => {
  const momentum = momentumSteps(-4, 0.1, 0.9, 60, false);
  const nag = momentumSteps(-4, 0.1, 0.9, 60, true);

  it('measures the slope at the look-ahead point w − βv for NAG', () => {
    const step = nag[3]!;
    expect(step.measuredAt).toBeCloseTo(step.weight - 0.9 * step.velocity);
    expect(momentum[3]!.measuredAt).toBe(momentum[3]!.weight);
  });

  it('starts the same: with no velocity yet, both take the same first step', () => {
    expect(nag[0]!.newWeight).toBeCloseTo(momentum[0]!.newWeight);
    expect(nag[0]!.newWeight).toBeCloseTo(-3.6);
  });

  it('swings past the minimum less with NAG', () => {
    expect(furthestPastMinimum(momentum)).toBeCloseTo(2.41, 2);
    expect(furthestPastMinimum(nag)).toBeCloseTo(1.42, 2);
  });

  it('settles with NAG while momentum is still swinging after 60 steps', () => {
    expect(settledFrom(nag)).toBe(42);
    expect(settledFrom(momentum)).toBe(0);
  });
});
