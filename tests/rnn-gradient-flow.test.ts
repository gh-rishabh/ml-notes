import { describe, expect, it } from 'vitest';
import {
  activationSlope,
  clipToSize,
  signalReaching,
  updateSize,
} from '../src/lib/rnn-gradient-flow';

describe('activation slopes', () => {
  it('keeps the tanh slope between 0 and 1, with 1 only at 0', () => {
    expect(activationSlope(0, 'tanh')).toBe(1);
    expect(activationSlope(2, 'tanh')).toBeLessThan(0.1);
  });

  it('makes the ReLU slope exactly 1 when active and 0 when not', () => {
    expect(activationSlope(0.3, 'relu')).toBe(1);
    expect(activationSlope(-0.3, 'relu')).toBe(0);
  });
});

describe('signal reaching each step', () => {
  it('gives the last step a signal of 1', () => {
    expect(signalReaching(1, 'tanh').at(-1)).toBe(1);
  });

  it('fades with tanh and a memory weight of 1', () => {
    const signals = signalReaching(1, 'tanh');
    expect(signals[0]).toBeLessThan(0.05);
    signals
      .slice(1)
      .forEach((value, index) => expect(value).toBeGreaterThanOrEqual(signals[index]!));
  });

  it('grows as 1.5 to the power 19 with ReLU and a memory weight of 1.5, because every unit stays active', () => {
    expect(signalReaching(1.5, 'relu')[0]).toBeCloseTo(1.5 ** 19, 6);
  });

  it('fades as 0.5 to the power 19 with ReLU and a memory weight of 0.5', () => {
    expect(signalReaching(0.5, 'relu')[0]).toBeCloseTo(0.5 ** 19, 12);
  });
});

describe('gradient clipping', () => {
  it('shrinks a big update to the limit and keeps the shares the same', () => {
    const signals = signalReaching(1.5, 'relu');
    const clipped = clipToSize(signals, 5);
    expect(updateSize(clipped)).toBeCloseTo(5, 10);
    expect(clipped[0]! / clipped.at(-1)!).toBeCloseTo(signals[0]! / signals.at(-1)!, 6);
  });

  it('leaves a small update alone', () => {
    const signals = signalReaching(1, 'tanh');
    expect(clipToSize(signals, 5)).toEqual(signals);
  });
});
