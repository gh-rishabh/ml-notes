/** The two classic ways to score attention: Bahdanau's additive network and Luong's dot product, on the same example. */
import { SAMPLE_ENCODER_STATES, contextVector, softmax } from './attention';

export { SAMPLE_ENCODER_STATES };

/** The decoder state before writing the first word (Bahdanau scores with this). A made-up sample. */
export const PREVIOUS_DECODER_STATE = [-0.3, 0.8, 0.6, 0.2];

/** The decoder state after its first step (Luong scores with this). A made-up sample. */
export const CURRENT_DECODER_STATE = [-0.5, 1.0, 0.8, 0.3];

/** A small alignment network: 8 inputs ([s; h]), 3 tanh units, 1 output. Untrained sample weights. */
export const SAMPLE_ALIGNMENT_NETWORK = {
  hidden: [
    [0.5, -0.2, 0.1, 0.3, -0.4, 0.6, 0.5, 0.1],
    [-0.3, 0.4, 0.2, -0.1, 0.2, 0.3, -0.2, 0.4],
    [0.1, 0.1, -0.5, 0.2, 0.3, -0.1, 0.4, -0.3],
  ],
  hiddenBias: [0, 0, 0],
  output: [0.9, -0.4, 0.6],
};

/** Bahdanau: e_j = vᵀ · tanh(W · [s; h_j] + b), worked out for every encoder state at once. */
export function additiveScores(
  decoderState: number[],
  states = SAMPLE_ENCODER_STATES,
  network = SAMPLE_ALIGNMENT_NETWORK,
) {
  const joined = states.map((state) => [...decoderState, ...state]);
  const hidden = joined.map((row) =>
    network.hidden.map((weights, unit) =>
      Math.tanh(
        weights.reduce(
          (sum, weight, index) => sum + weight * row[index]!,
          network.hiddenBias[unit]!,
        ),
      ),
    ),
  );
  const scores = hidden.map((units) =>
    units.reduce((sum, value, unit) => sum + value * network.output[unit]!, 0),
  );
  return { joined, hidden, scores };
}

/** Luong dot: e_j = s · h_j. Both vectors must have the same length. */
export function dotScores(decoderState: number[], states = SAMPLE_ENCODER_STATES) {
  return states.map((state) =>
    state.reduce((sum, value, index) => sum + value * decoderState[index]!, 0),
  );
}

/** Luong general: e_j = sᵀ · W · h_j, which also works when s and h differ in length. */
export function generalScores(
  decoderState: number[],
  matrix: number[][],
  states = SAMPLE_ENCODER_STATES,
) {
  return states.map((state) => {
    const projected = matrix.map((row) =>
      row.reduce((sum, weight, index) => sum + weight * state[index]!, 0),
    );
    return projected.reduce((sum, value, index) => sum + value * decoderState[index]!, 0);
  });
}

/** Weights and context from any scores. */
export function attend(scores: number[], states = SAMPLE_ENCODER_STATES) {
  const weights = softmax(scores);
  return { weights, context: contextVector(weights, states) };
}

/**
 * Numbers each scorer must learn, for decoder and encoder states of size d and n hidden units.
 * Additive: W (2d × n), its biases (n) and v (n); an output bias would add the same amount to every score,
 * which softmax ignores, so it is left out.
 */
export const scorerParameters = (size: number, hiddenUnits: number) => ({
  additive: 2 * size * hiddenUnits + 2 * hiddenUnits,
  general: size * size,
  dot: 0,
});
