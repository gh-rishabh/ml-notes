/** A small encoder–decoder example: decoder steps in training and prediction, the loss, the reversing trick and embedding sizes. */

export const ENGLISH_VOCABULARY = ['think', 'about', 'it', 'come', 'in'] as const;
export const HINDI_VOCABULARY = ['⟨start⟩', 'सोच', 'लो', 'अंदर', 'आ', 'जाओ', '⟨end⟩'] as const;
export const END = '⟨end⟩';
export const START = '⟨start⟩';

export const TRAINING_PAIR = { english: ['Think', 'about', 'it'], hindi: ['सोच', 'लो'] };

/**
 * Softmax outputs over HINDI_VOCABULARY, one row per decoder step. Made-up samples: the training rows come from
 * an untrained model, and the prediction rows from a model that has learned a little but not enough.
 */
export const TRAINING_PROBABILITIES = [
  [0.05, 0.1, 0.45, 0.15, 0.1, 0.1, 0.05],
  [0.05, 0.15, 0.1, 0.1, 0.05, 0.5, 0.05],
  [0.05, 0.1, 0.1, 0.1, 0.1, 0.15, 0.4],
];

export const PREDICTION_PROBABILITIES = [
  [0.05, 0.5, 0.1, 0.1, 0.05, 0.15, 0.05],
  [0.05, 0.1, 0.15, 0.1, 0.05, 0.45, 0.1],
  [0.05, 0.1, 0.4, 0.1, 0.1, 0.15, 0.1],
  [0.05, 0.05, 0.1, 0.1, 0.1, 0.1, 0.5],
];

/** Greedy decoding: the word with the highest probability. */
export const greedyPick = (probabilities: number[]) =>
  HINDI_VOCABULARY[probabilities.indexOf(Math.max(...probabilities))]!;

export interface DecoderStep {
  input: string;
  predicted: string;
  probabilities: number[];
  truth?: string;
  trueProbability?: number;
}

/** Training with teacher forcing: the input at each step is the true previous word, whatever was predicted. */
export function runTraining(target = [...TRAINING_PAIR.hindi, END], rows = TRAINING_PROBABILITIES) {
  return target.map((truth, step): DecoderStep => {
    const probabilities = rows[step]!;
    return {
      input: step === 0 ? START : target[step - 1]!,
      predicted: greedyPick(probabilities),
      probabilities,
      truth,
      trueProbability:
        probabilities[HINDI_VOCABULARY.indexOf(truth as (typeof HINDI_VOCABULARY)[number])]!,
    };
  });
}

/** Prediction: each chosen word is fed back in, until ⟨end⟩ or the length limit. */
export function runPrediction(rows = PREDICTION_PROBABILITIES, maxLength = 10) {
  const steps: DecoderStep[] = [];
  let input: string = START;
  for (let step = 0; step < Math.min(rows.length, maxLength); step += 1) {
    const probabilities = rows[step]!;
    const predicted = greedyPick(probabilities);
    steps.push({ input, predicted, probabilities });
    if (predicted === END) break;
    input = predicted;
  }
  return steps;
}

export type LogBase = 'natural' | 'ten';

/** Categorical cross-entropy for one-hot targets: −log(p of the true word) at each step, then added up. */
export function sequenceLoss(trueProbabilities: number[], base: LogBase = 'natural') {
  const log = base === 'natural' ? Math.log : Math.log10;
  const perStep = trueProbabilities.map((probability) => -log(probability));
  const total = perStep.reduce((sum, value) => sum + value, 0);
  return { perStep, total, mean: total / perStep.length };
}

/**
 * Steps between reading source word i and writing target word i, if word i translates to word i.
 * The encoder reads n words; target word i comes out n + i steps after the start.
 */
export function wordDistances(length: number, reversed: boolean) {
  return Array.from({ length }, (_, index) => {
    const word = index + 1;
    const readAt = reversed ? length - word + 1 : word;
    return length + word - readAt;
  });
}

/** One-hot needs one number per vocabulary word; an embedding needs `dimensions` numbers, from a table of vocabulary × dimensions. */
export const embeddingCounts = (vocabulary: number, dimensions: number) => ({
  oneHotLength: vocabulary,
  embeddingLength: dimensions,
  tableParameters: vocabulary * dimensions,
});
