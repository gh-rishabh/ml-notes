import { describe, expect, it } from 'vitest';
import { RNN_TYPES, countFilled } from '../src/lib/rnn-types';

const type = (id: string) => RNN_TYPES.find((entry) => entry.id === id)!;

describe('RNN types', () => {
  it('has as many time steps for inputs as for outputs', () => {
    for (const entry of RNN_TYPES) expect(entry.inputs.length).toBe(entry.outputs.length);
  });

  it('gives each type its number of inputs and outputs', () => {
    const counts = RNN_TYPES.map((entry) => [
      entry.id,
      countFilled(entry.inputs),
      countFilled(entry.outputs),
    ]);
    expect(counts).toEqual([
      ['many-to-one', 4, 1],
      ['one-to-many', 1, 4],
      ['many-to-many-same', 3, 3],
      ['encoder-decoder', 5, 4],
      ['one-to-one', 1, 1],
    ]);
  });

  it('only outputs in the encoder–decoder after the whole input is read', () => {
    const translation = type('encoder-decoder');
    const firstOutput = translation.outputs.findIndex((output) => output !== null);
    expect(firstOutput).toBe(translation.encoderSteps);
    expect(translation.inputs.slice(firstOutput).every((input) => input === null)).toBe(true);
  });

  it('gives an output at the same step as each input when the lengths are the same', () => {
    const tagging = type('many-to-many-same');
    tagging.inputs.forEach((input, index) =>
      expect(input !== null).toBe(tagging.outputs[index] !== null),
    );
  });

  it('counts one-to-one as not recurrent', () => {
    expect(RNN_TYPES.filter((entry) => !entry.isRecurrent).map((entry) => entry.id)).toEqual([
      'one-to-one',
    ]);
  });
});
