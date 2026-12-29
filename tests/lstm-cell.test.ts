import { describe, expect, it } from 'vitest';
import {
  SAMPLE_INPUT,
  SAMPLE_LSTM_WEIGHTS,
  SAMPLE_PREVIOUS_CELL,
  SAMPLE_PREVIOUS_HIDDEN,
  lstmParameterCount,
  lstmStep,
  memoryAfterSteps,
  multiplyEach,
} from '../src/lib/lstm-cell';

const step = lstmStep(
  SAMPLE_INPUT,
  SAMPLE_PREVIOUS_HIDDEN,
  SAMPLE_PREVIOUS_CELL,
  SAMPLE_LSTM_WEIGHTS,
);

describe('one LSTM step', () => {
  it('joins h and x into 7 numbers', () => {
    expect(step.joined).toEqual([0.2, -0.1, 0.4, 0, 1, 0, 0]);
  });

  it('keeps every gate between 0 and 1 and the candidate between −1 and 1', () => {
    for (const gate of [step.forgetGate, step.inputGate, step.outputGate])
      gate.forEach((value) => expect(value > 0 && value < 1).toBe(true));
    step.candidate.forEach((value) => expect(Math.abs(value)).toBeLessThan(1));
  });

  it('builds the cell as fₜ ⊙ cₜ₋₁ + iₜ ⊙ c̃ₜ and the hidden state as oₜ ⊙ tanh(cₜ)', () => {
    step.cell.forEach((value, index) =>
      expect(value).toBeCloseTo(
        step.forgetGate[index]! * SAMPLE_PREVIOUS_CELL[index]! +
          step.inputGate[index]! * step.candidate[index]!,
        12,
      ),
    );
    step.hidden.forEach((value, index) =>
      expect(value).toBeCloseTo(step.outputGate[index]! * Math.tanh(step.cell[index]!), 12),
    );
  });

  it('keeps unit 1 and mostly forgets unit 2, in this example', () => {
    expect(step.forgetGate[0]).toBeGreaterThan(0.9);
    expect(step.forgetGate[1]).toBeLessThan(0.1);
  });

  it('multiplies element by element', () => {
    expect(multiplyEach([4, 5, 6], [1, 2, 3])).toEqual([4, 10, 18]);
  });
});

describe('memory over many steps', () => {
  it('stays exactly the same with forget 1 and input 0', () => {
    expect(memoryAfterSteps([4, 5, 6], [0.5, -0.3, 0.9], 1, 0, 100)).toEqual([4, 5, 6]);
  });

  it('halves with forget 0.5 and input 0', () => {
    expect(memoryAfterSteps([4, 5, 6], [0, 0, 0], 0.5, 0, 1)).toEqual([2, 2.5, 3]);
  });
});

describe('parameters', () => {
  it('has 96 for 3 units and 4 inputs: four layers of 3 × 7 weights and 3 biases', () => {
    expect(lstmParameterCount(3, 4)).toEqual({ perLayer: 24, total: 96 });
  });
});
