/**
 * The ball on the home page. Its valley is loss = position², so the slope is 2 × position,
 * and every step is one real step of gradient descent.
 */
export const START_POSITION = -2.6;
/** The valley is drawn from -EDGE to EDGE. */
export const EDGE = 3;
const CLOSE_TO_BOTTOM = 0.05;

export const loss = (position: number) => position * position;

export const takeStep = (position: number, stepSize: number) => position - stepSize * 2 * position;

export const isOutside = (position: number) => Math.abs(position) > EDGE;

/** Keeps a ball that jumped out at the edge of the picture. */
export const keepInView = (position: number) => Math.max(-EDGE, Math.min(EDGE, position));

/** What to tell the reader after each step. */
export function describeWalk(position: number, steps: number): string {
  const mistake = loss(position).toFixed(2);
  if (isOutside(position)) {
    return 'Too big! The ball jumped out of the valley. Start again with a smaller step.';
  }
  if (steps === 0) return `Mistake now: ${mistake}`;
  if (loss(position) < CLOSE_TO_BOTTOM) {
    return `You reached the bottom in ${steps} ${steps === 1 ? 'step' : 'steps'}. Mistake: ${mistake}`;
  }
  return `Step ${steps}. Mistake now: ${mistake}`;
}
