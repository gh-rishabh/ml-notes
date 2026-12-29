import { describe, expect, it } from 'vitest';
import {
  SAMPLE_STACKED_LAYERS,
  STACKED_WORDS,
  recurrentLayerParameters,
  runStackedRnn,
  stackedCell,
  stackedModelParameters,
} from '../src/lib/stacked-rnn';

describe('runStackedRnn', () => {
  const run = runStackedRnn(
    STACKED_WORDS.map(({ vector }) => vector),
    SAMPLE_STACKED_LAYERS,
  );

  it('fills a grid of 3 words by 2 layers, with 3 then 2 numbers per cell', () => {
    expect(run.states).toHaveLength(3);
    run.states.forEach((column) => {
      expect(column[0]).toHaveLength(3);
      expect(column[1]).toHaveLength(2);
    });
  });

  it('starts layer 1 from the word alone and layer 2 from layer 1', () => {
    const first = stackedCell(SAMPLE_STACKED_LAYERS[0]!, [1, 0, 0], [0, 0, 0]);
    expect(run.states[0]![0]).toEqual(first);
    expect(first.map((value) => Number(value.toFixed(2)))).toEqual([0.66, -0.2, 0.38]);
    expect(run.states[0]![1]).toEqual(stackedCell(SAMPLE_STACKED_LAYERS[1]!, first, [0, 0]));
  });

  it('gives a probability between 0 and 1', () => {
    expect(run.output).toBeGreaterThan(0);
    expect(run.output).toBeLessThan(1);
  });
});

describe('parameters', () => {
  it('matches the IMDB model in Keras', () => {
    expect(stackedModelParameters('rnn', 10000, 32, [5, 5])).toEqual({
      embedding: 320000,
      recurrent: [190, 55],
      dense: 6,
      total: 320251,
    });
  });

  it('counts LSTM and GRU layers like Keras', () => {
    expect(recurrentLayerParameters('lstm', 5, 32)).toBe(760);
    expect(recurrentLayerParameters('gru', 5, 32)).toBe(585);
    expect(recurrentLayerParameters('gru', 5, 5)).toBe(180);
  });

  it('counts the worked example: 3 inputs, 3 units, then 2 units', () => {
    expect(recurrentLayerParameters('rnn', 3, 3)).toBe(21);
    expect(recurrentLayerParameters('rnn', 2, 3)).toBe(12);
  });
});
