/**
 * The intuition behind an LSTM, told as stories read one piece at a time. At each step the forget gate can remove
 * things from the long-term memory, the input gate can add things, and the output gate can give an answer.
 */

export interface MemoryStep {
  text: string;
  removes?: string[];
  adds?: string[];
  answer?: string;
}

export const KINGDOM_STORY: MemoryStep[] = [
  { text: 'A story from 1,000 years ago…', adds: ['1,000 years ago'] },
  { text: '…of a kingdom in India called Pratapgarh.', adds: ['Pratapgarh'] },
  { text: 'Its king, Vikram, was very powerful and very kind.', adds: ['hero: Vikram'] },
  {
    text: 'An enemy king attacked. Vikram fought bravely and won, but he died.',
    removes: ['hero: Vikram'],
    adds: ['enemy king'],
  },
  {
    text: 'Vikram Junior became king: 1.5 times as strong, and set on revenge.',
    adds: ['hero: Vikram Junior'],
  },
  {
    text: 'At 20 he attacked the enemy king, but he was killed.',
    removes: ['hero: Vikram Junior'],
  },
  {
    text: 'Vikram Super Junior was not strong, but very smart. At 15 he attacked.',
    adds: ['hero: Super Junior'],
  },
  {
    text: 'He outwitted the enemy king and killed him. Revenge at last!',
    removes: ['enemy king'],
    adds: ['revenge taken'],
  },
  { text: 'Question: was it a good story?', answer: 'Yes: the hero won and took revenge.' },
];

export const PRONOUN_SENTENCES: MemoryStep[] = [
  { text: 'Ankita is a great girl.', adds: ['Ankita', 'girl'] },
  { text: '___ is the state topper.', answer: '"She", because the memory holds Ankita, a girl.' },
  { text: 'Nitish is a YouTuber.', removes: ['Ankita', 'girl'], adds: ['Nitish', 'boy'] },
  {
    text: '___ has made several videos on data science.',
    answer: '"He", because the memory now holds Nitish, a boy.',
  },
];

/** What the long-term memory holds after the first `count` steps. */
export function memoryAfter(steps: MemoryStep[], count: number): string[] {
  let memory: string[] = [];
  for (const step of steps.slice(0, count)) {
    memory = memory.filter((item) => !(step.removes ?? []).includes(item)).concat(step.adds ?? []);
  }
  return memory;
}

/** A plain RNN's single memory, pictured as holding only the most recent things it was told. */
export function recentOnly(steps: MemoryStep[], count: number, keep = 2): string[] {
  return steps
    .slice(0, count)
    .flatMap((step) => step.adds ?? [])
    .slice(-keep);
}
