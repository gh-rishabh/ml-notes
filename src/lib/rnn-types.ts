/** The shapes an RNN can take, each unrolled over time steps with one example task. */

export type RnnTypeId =
  'many-to-one' | 'one-to-many' | 'many-to-many-same' | 'encoder-decoder' | 'one-to-one';

export interface RnnType {
  id: RnnTypeId;
  name: string;
  task: string;
  /** What goes in at each time step; null means nothing new goes in. */
  inputs: (string | null)[];
  /** What comes out at each time step; null means no output at that step. */
  outputs: (string | null)[];
  /** For encoder–decoder: how many steps belong to the encoder. */
  encoderSteps?: number;
  isRecurrent: boolean;
}

export const RNN_TYPES: RnnType[] = [
  {
    id: 'many-to-one',
    name: 'Many-to-one',
    task: 'Sentiment analysis',
    inputs: ['movie', 'was', 'not', 'good'],
    outputs: [null, null, null, 'negative'],
    isRecurrent: true,
  },
  {
    id: 'one-to-many',
    name: 'One-to-many',
    task: 'Image captioning',
    inputs: ['image', null, null, null],
    outputs: ['a', 'man', 'playing', 'cricket'],
    isRecurrent: true,
  },
  {
    id: 'many-to-many-same',
    name: 'Many-to-many, same length',
    task: 'Part-of-speech tagging',
    inputs: ['Ram', 'is', 'eating'],
    outputs: ['noun', 'aux', 'verb'],
    isRecurrent: true,
  },
  {
    id: 'encoder-decoder',
    name: 'Many-to-many, encoder–decoder',
    task: 'Machine translation',
    inputs: ['hey', 'my', 'name', 'is', 'Nitish', null, null, null, null],
    outputs: [null, null, null, null, null, 'मेरा', 'नाम', 'नीतीश', 'है'],
    encoderSteps: 5,
    isRecurrent: true,
  },
  {
    id: 'one-to-one',
    name: 'One-to-one',
    task: 'Image classification',
    inputs: ['image'],
    outputs: ['cat'],
    isRecurrent: false,
  },
];

export const countFilled = (items: (string | null)[]) =>
  items.filter((item) => item !== null).length;
