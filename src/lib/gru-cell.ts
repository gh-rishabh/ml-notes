/** One GRU step worked out from its gates, the story used to explain GRU memory, and GRU and LSTM sizes. */
import { addEach, multiplyEach, type Vector } from './lstm-cell';

/** What each of the 4 memory numbers stands for in the story. A picture to explain the idea: real units are not this easy to read. */
export const MEMORY_ASPECTS = ['power', 'conflict', 'tragedy', 'revenge'] as const;

/** The memory after the third sentence of the story, with the gates and the guess for the fourth sentence. */
export const SAMPLE_GRU_STEP = {
  previous: [0.6, 0.6, 0.7, 0.1],
  resetGate: [0.8, 0.2, 0.1, 0.9],
  candidate: [0.7, 0.2, 0.1, 0.2],
  updateGate: [0.1, 0.7, 0.8, 0.2],
};

export interface GruStep {
  resetMemory: Vector;
  keepShare: Vector;
  oldPart: Vector;
  newPart: Vector;
  hidden: Vector;
}

/** r ⊙ hₜ₋₁ is what the candidate layer sees; then hₜ = (1 − z) ⊙ hₜ₋₁ + z ⊙ h̃ₜ. */
export function gruStepFromGates(
  previous: Vector,
  resetGate: Vector,
  candidate: Vector,
  updateGate: Vector,
): GruStep {
  const keepShare = updateGate.map((value) => 1 - value);
  const oldPart = multiplyEach(keepShare, previous);
  const newPart = multiplyEach(updateGate, candidate);
  return {
    resetMemory: multiplyEach(resetGate, previous),
    keepShare,
    oldPart,
    newPart,
    hidden: addEach(oldPart, newPart),
  };
}

const roundTo = (value: number, places: number) => Number(value.toFixed(places));

const STEP_FOUR = gruStepFromGates(
  SAMPLE_GRU_STEP.previous,
  SAMPLE_GRU_STEP.resetGate,
  SAMPLE_GRU_STEP.candidate,
  SAMPLE_GRU_STEP.updateGate,
).hidden.map((value) => roundTo(value, 2));

/** The story, one sentence per step, with the memory after each one. Sentence 4's memory is worked out by the GRU step above. */
export const GRU_STORY: { sentence: string; memory: Vector; why: string }[] = [
  {
    sentence: 'There was a king, Vikram, very strong and very powerful.',
    memory: [0.5, 0, 0, 0],
    why: 'A powerful king is introduced, so only power goes up.',
  },
  {
    sentence: 'There was an enemy king, Kaali.',
    memory: [1, 0.5, 0, 0],
    why: 'A second king means more power, and the word "enemy" starts the conflict.',
  },
  {
    sentence: 'They fought a war, and Kaali killed Vikram.',
    memory: SAMPLE_GRU_STEP.previous,
    why: 'Vikram dies, so power falls. A real war raises conflict, his death raises tragedy, and a little revenge appears.',
  },
  {
    sentence: 'Vikram had a son, Vikram Junior, who grew up as strong as his father.',
    memory: STEP_FOUR,
    why: 'A new strong king adds a little power. Nobody is fighting, so conflict falls. The death is old news, so tragedy falls. Revenge grows a little.',
  },
  {
    sentence: 'He also attacked Kaali, but he was killed.',
    memory: [0.8, 0.8, 0.9, 0.5],
    why: 'Another war and another death: conflict and tragedy jump. He attacked to take revenge, so revenge goes up.',
  },
  {
    sentence: 'His son, Vikram Super Junior, grew up and fought Kaali too.',
    memory: [1, 0.9, 0.8, 0.6],
    why: 'One more strong king brings power back to 1, and a third war takes conflict to 0.9.',
  },
  {
    sentence: 'He killed Kaali and took revenge for his father and grandfather.',
    memory: [0.7, 0.5, 0.3, 1],
    why: 'The villain is dead and the wars are over, so power and conflict fall. His death is not sad, so tragedy falls too. Revenge is complete.',
  },
];

/** hₜ for one number: (1 − z) of the old value plus z of the guess. */
export const blendOne = (old: number, guess: number, updateGate: number) =>
  (1 - updateGate) * old + updateGate * guess;

/** How much of an old value is left after the same update gate many steps in a row. */
export const keptAfterSteps = (updateGate: number, steps: number) => (1 - updateGate) ** steps;

/**
 * Each small layer reads [hₜ₋₁, xₜ]: units × (units + inputs) weights and units biases.
 * A GRU has 3 such layers and an LSTM 4. Keras's GRU (reset_after=True, the default) keeps a second bias per layer.
 */
export function gruParameterCount(units: number, inputs: number) {
  const perLayer = units * (units + inputs) + units;
  return {
    perLayer,
    gru: 3 * perLayer,
    lstm: 4 * perLayer,
    kerasGru: 3 * (perLayer + units),
  };
}
