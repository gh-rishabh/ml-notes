import { describe, expect, it } from 'vitest';
import {
  END,
  START,
  TRAINING_PROBABILITIES,
  PREDICTION_PROBABILITIES,
  embeddingCounts,
  greedyPick,
  runPrediction,
  runTraining,
  sequenceLoss,
  wordDistances,
} from '../src/lib/seq2seq';

describe('sample probabilities', () => {
  it('add up to 1 at every step', () => {
    [...TRAINING_PROBABILITIES, ...PREDICTION_PROBABILITIES].forEach((row) =>
      expect(row.reduce((sum, value) => sum + value, 0)).toBeCloseTo(1),
    );
  });
});

describe('runTraining', () => {
  const steps = runTraining();

  it('feeds the true previous word, not the prediction (teacher forcing)', () => {
    expect(steps.map((step) => step.input)).toEqual([START, 'सोच', 'लो']);
    expect(steps.map((step) => step.predicted)).toEqual(['लो', 'जाओ', END]);
  });

  it('reads the probability of the true word at each step', () => {
    expect(steps.map((step) => step.trueProbability)).toEqual([0.1, 0.1, 0.4]);
  });
});

describe('runPrediction', () => {
  it('feeds each chosen word back in and stops at ⟨end⟩', () => {
    const steps = runPrediction();
    expect(steps.map((step) => step.input)).toEqual([START, 'सोच', 'जाओ', 'लो']);
    expect(steps.map((step) => step.predicted)).toEqual(['सोच', 'जाओ', 'लो', END]);
  });

  it('stops at the length limit if ⟨end⟩ never comes', () => {
    expect(runPrediction(PREDICTION_PROBABILITIES.slice(0, 3), 2)).toHaveLength(2);
  });

  it('picks the highest probability', () => {
    expect(greedyPick([0.1, 0.2, 0.7, 0, 0, 0, 0])).toBe('लो');
  });
});

describe('sequenceLoss', () => {
  it('gives 2.39 with log base 10 and 5.52 with the natural log', () => {
    expect(sequenceLoss([0.1, 0.1, 0.4], 'ten').total).toBeCloseTo(2.398, 3);
    expect(sequenceLoss([0.1, 0.1, 0.4], 'natural').total).toBeCloseTo(5.521, 3);
  });
});

describe('wordDistances', () => {
  it('keeps every pair n steps apart in normal order', () => {
    expect(wordDistances(3, false)).toEqual([3, 3, 3]);
  });

  it('brings the first pair close when reversed, with the same average', () => {
    expect(wordDistances(3, true)).toEqual([1, 3, 5]);
    const reversed = wordDistances(8, true);
    expect(reversed.reduce((sum, value) => sum + value, 0) / 8).toBe(8);
  });
});

describe('embeddingCounts', () => {
  it('compares one-hot length with embedding length', () => {
    expect(embeddingCounts(160000, 1000)).toEqual({
      oneHotLength: 160000,
      embeddingLength: 1000,
      tableParameters: 160000000,
    });
  });
});
