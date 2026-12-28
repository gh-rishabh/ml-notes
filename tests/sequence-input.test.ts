import { describe, expect, it } from 'vitest';
import {
  SAMPLE_SENTENCES,
  annInputSize,
  firstLayerWeights,
  oneHot,
  paddedInput,
  paddingShare,
  vocabulary,
} from '../src/lib/sequence-input';

describe('one-hot sentences', () => {
  const words = vocabulary(SAMPLE_SENTENCES);

  it('has 12 different words', () => {
    expect(words.length).toBe(12);
  });

  it('puts a single 1 at the word', () => {
    expect(oneHot('hey', words)).toEqual([1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0]);
  });

  it('gives 36, 48 and 60 inputs without padding', () => {
    expect(SAMPLE_SENTENCES.map((sentence) => sentence.length * words.length).sort()).toEqual([
      36, 48, 60,
    ]);
  });

  it('pads the 3-word sentence to 5 rows, the last 2 all zeros', () => {
    const rows = paddedInput(SAMPLE_SENTENCES[1]!, words, 5);
    expect(rows.flat().length).toBe(60);
    expect(
      rows
        .slice(3)
        .flat()
        .every((value) => value === 0),
    ).toBe(true);
    expect(rows.slice(0, 3).map((row) => row.indexOf(1))).toEqual([5, 6, 7]);
  });
});

describe('the cost of padding', () => {
  it('needs 10 lakh inputs and 1 crore weights for 10,000 words, 100 slots and 10 neurons', () => {
    expect(annInputSize(10_000, 100)).toBe(1_000_000);
    expect(firstLayerWeights(annInputSize(10_000, 100), 10)).toBe(10_000_000);
  });

  it('is 95% padding for a 5-word text in 100 slots', () => {
    expect(paddingShare(5, 100)).toBeCloseTo(0.95);
  });
});
