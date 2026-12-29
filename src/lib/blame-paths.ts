/**
 * Backpropagation through time without the maths: which paths the blame takes from the loss back to each weight,
 * and how many memory links each path has to cross.
 */

export type SharedWeight = 'output' | 'input' | 'recurrent';

export interface BlamePath {
  /** The time step (1-based) where this use of the weight happened. */
  step: number;
  /** Memory links the blame crosses, going back from the last step to this one. */
  linksBack: number;
}

/** One path per use of the weight that can change the loss, starting from the last step. */
export function blamePaths(weight: SharedWeight, words: number): BlamePath[] {
  if (weight === 'output') return [{ step: words, linksBack: 0 }];
  // The memory weight at step 1 multiplies a memory of zeros, so that use changes nothing.
  const firstStep = weight === 'recurrent' ? 2 : 1;
  const paths: BlamePath[] = [];
  for (let step = words; step >= firstStep; step--) paths.push({ step, linksBack: words - step });
  return paths;
}

/** Share of the blame left after crossing `links` memory links, when each link keeps `keptPerLink` of it. */
export function blameLeft(links: number, keptPerLink: number): number {
  return keptPerLink ** links;
}
