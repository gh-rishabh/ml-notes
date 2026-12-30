/** Bahdanau-style attention on a small example: scores, softmax weights and the context vector for each decoder step. */

export const SOURCE_WORDS = ['Turn', 'off', 'the', 'lights'] as const;
export const TARGET_WORDS = ['लाइट', 'बंद', 'करो', '⟨end⟩'] as const;

/**
 * Alignment scores e[i][j]: row i is the decoder step, column j the source word. A made-up sample of what a trained
 * scorer might give; the weights and context vectors below are worked out from it.
 */
export const SAMPLE_SCORES = [
  [0.2, 0.1, 0.3, 2.5],
  [1.8, 2.0, 0.1, 0.4],
  [2.2, 0.9, 0.0, 0.3],
  [0.3, 0.2, 0.4, 1.0],
];

/** Encoder hidden states h_j, 4 numbers each. A made-up sample. */
export const SAMPLE_ENCODER_STATES = [
  [0.8, 0.1, -0.3, 0.5],
  [0.6, -0.7, 0.2, 0.1],
  [0.0, 0.2, 0.1, -0.1],
  [-0.4, 0.9, 0.7, 0.3],
];

/** Turns any scores into positive weights that add up to 1. Subtracting the largest score first keeps exp from overflowing. */
export function softmax(scores: number[]) {
  const largest = Math.max(...scores);
  const powers = scores.map((score) => Math.exp(score - largest));
  const total = powers.reduce((sum, value) => sum + value, 0);
  return powers.map((value) => value / total);
}

/** c = Σ α_j h_j: a weighted sum of the encoder states, the same size as one state. */
export function contextVector(weights: number[], states: number[][]) {
  return states[0]!.map((_, dimension) =>
    weights.reduce((sum, weight, index) => sum + weight * states[index]![dimension]!, 0),
  );
}

export function attentionStep(
  step: number,
  scores = SAMPLE_SCORES,
  states = SAMPLE_ENCODER_STATES,
) {
  const stepScores = scores[step]!;
  const weights = softmax(stepScores);
  return { scores: stepScores, weights, context: contextVector(weights, states) };
}

/** Additive (Bahdanau) score: e = v · tanh(W s + U h), one number from the decoder state s and one encoder state h. */
export function additiveScore(v: number[], W: number[][], U: number[][], s: number[], h: number[]) {
  const hidden = W.map((row, unit) => {
    const fromDecoder = row.reduce((sum, weight, index) => sum + weight * s[index]!, 0);
    const fromEncoder = U[unit]!.reduce((sum, weight, index) => sum + weight * h[index]!, 0);
    return Math.tanh(fromDecoder + fromEncoder);
  });
  return hidden.reduce((sum, value, unit) => sum + value * v[unit]!, 0);
}

/** One weight for every pair of decoder step and source word. */
export const weightCount = (sourceLength: number, targetLength: number) =>
  sourceLength * targetLength;

/** An illustration of reordering: English adjective–noun order becomes noun–adjective in French. */
export const REORDER_EXAMPLE = {
  source: ['the', 'European', 'Economic', 'Area'],
  target: ['la', 'zone', 'économique', 'européenne'],
  weights: [
    [0.85, 0.05, 0.04, 0.06],
    [0.05, 0.05, 0.1, 0.8],
    [0.02, 0.08, 0.85, 0.05],
    [0.03, 0.88, 0.05, 0.04],
  ],
};
