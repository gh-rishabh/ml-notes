/** Turning sentences into fixed-size inputs for an ordinary neural network, and what that costs. */

/** Three small sample sentences. Together they use 12 different words. */
export const SAMPLE_SENTENCES: string[][] = [
  ['hey', 'my', 'name', 'is', 'nitish'],
  ['how', 'are', 'you'],
  ['i', 'love', 'this', 'movie'],
];

/** Every different word, in the order it first appears. */
export function vocabulary(sentences: string[][]): string[] {
  return [...new Set(sentences.flat())];
}

/** A list as long as the vocabulary, with a 1 at the word's place and 0 everywhere else. */
export function oneHot(word: string, words: string[]): number[] {
  return words.map((entry) => (entry === word ? 1 : 0));
}

/** One row per word slot. Slots after the end of the sentence are all zeros (padding). */
export function paddedInput(sentence: string[], words: string[], slots: number): number[][] {
  return Array.from({ length: slots }, (_, index) =>
    index < sentence.length ? oneHot(sentence[index]!, words) : Array<number>(words.length).fill(0),
  );
}

/** Inputs an ANN needs when every text is padded to the longest one. */
export function annInputSize(vocabularySize: number, longestText: number): number {
  return vocabularySize * longestText;
}

/** Weights between the inputs and the first hidden layer, without biases. */
export function firstLayerWeights(inputs: number, hiddenNeurons: number): number {
  return inputs * hiddenNeurons;
}

/** Share of the input that is padding, for a text of `words` words padded to `slots`. */
export function paddingShare(words: number, slots: number): number {
  return 1 - Math.min(words, slots) / slots;
}
