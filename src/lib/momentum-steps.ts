/** Momentum and Nesterov momentum on the U-shaped loss L = ½w², with every number of each step kept. */

export interface MomentumStep {
  weight: number;
  velocity: number;
  /** Where the slope is measured: the weight itself for momentum, the look-ahead point for NAG. */
  measuredAt: number;
  slope: number;
  newVelocity: number;
  newWeight: number;
}

/** The slope of L = ½w² is w. */
const slopeOfHalfSquare = (weight: number) => weight;

export function momentumSteps(
  start: number,
  learningRate: number,
  beta: number,
  steps: number,
  nesterov: boolean,
): MomentumStep[] {
  let weight = start;
  let velocity = 0;
  return Array.from({ length: steps }, () => {
    const measuredAt = nesterov ? weight - beta * velocity : weight;
    const slope = slopeOfHalfSquare(measuredAt);
    const newVelocity = beta * velocity + learningRate * slope;
    const step = {
      weight,
      velocity,
      measuredAt,
      slope,
      newVelocity,
      newWeight: weight - newVelocity,
    };
    weight = step.newWeight;
    velocity = newVelocity;
    return step;
  });
}

/** The first step from which the weight stays within `distance` of the minimum at 0, or 0 if it never does. */
export function settledFrom(steps: MomentumStep[], distance = 0.05): number {
  const weights = [...steps.map((step) => step.weight), steps.at(-1)!.newWeight];
  const index = weights.findIndex((_, start) =>
    weights.slice(start).every((weight) => Math.abs(weight) < distance),
  );
  return index === -1 ? 0 : index;
}

/** How far past the minimum it swings. */
export function furthestPastMinimum(steps: MomentumStep[]): number {
  return Math.max(0, ...steps.map((step) => step.newWeight));
}
