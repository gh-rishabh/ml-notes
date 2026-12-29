import { describe, expect, it } from 'vitest';
import {
  GRU_STORY,
  SAMPLE_GRU_STEP,
  blendOne,
  gruParameterCount,
  gruStepFromGates,
  keptAfterSteps,
} from '../src/lib/gru-cell';

const rounded = (values: number[]) => values.map((value) => Number(value.toFixed(2)));

describe('gruStepFromGates', () => {
  const step = gruStepFromGates(
    SAMPLE_GRU_STEP.previous,
    SAMPLE_GRU_STEP.resetGate,
    SAMPLE_GRU_STEP.candidate,
    SAMPLE_GRU_STEP.updateGate,
  );

  it('resets the old memory number by number', () => {
    expect(rounded(step.resetMemory)).toEqual([0.48, 0.12, 0.07, 0.09]);
  });

  it('keeps 1 − z of the old memory and adds z of the guess', () => {
    expect(rounded(step.keepShare)).toEqual([0.9, 0.3, 0.2, 0.8]);
    expect(rounded(step.oldPart)).toEqual([0.54, 0.18, 0.14, 0.08]);
    expect(rounded(step.newPart)).toEqual([0.07, 0.14, 0.08, 0.04]);
    expect(rounded(step.hidden)).toEqual([0.61, 0.32, 0.22, 0.12]);
  });
});

describe('GRU_STORY', () => {
  it('has seven sentences of four numbers', () => {
    expect(GRU_STORY).toHaveLength(7);
    GRU_STORY.forEach(({ memory }) => expect(memory).toHaveLength(4));
  });

  it('uses the worked-out step for sentence 4', () => {
    expect(GRU_STORY[2]!.memory).toEqual(SAMPLE_GRU_STEP.previous);
    expect(GRU_STORY[3]!.memory).toEqual([0.61, 0.32, 0.22, 0.12]);
  });
});

describe('blendOne and keptAfterSteps', () => {
  it('passes the old value through when z is 0 and takes the guess when z is 1', () => {
    expect(blendOne(0.6, 0.2, 0)).toBe(0.6);
    expect(blendOne(0.6, 0.2, 1)).toBe(0.2);
    expect(blendOne(0.6, 0.2, 0.7)).toBeCloseTo(0.32);
  });

  it('keeps most of an old value for many steps only when z is small', () => {
    expect(keptAfterSteps(0.05, 20)).toBeCloseTo(0.358, 3);
    expect(keptAfterSteps(0.5, 20)).toBeLessThan(0.000001);
  });
});

describe('gruParameterCount', () => {
  it('counts 3 layers for a GRU and 4 for an LSTM', () => {
    expect(gruParameterCount(4, 3)).toEqual({ perLayer: 32, gru: 96, lstm: 128, kerasGru: 108 });
  });
});
