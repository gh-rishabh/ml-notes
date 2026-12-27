/** The exponentially weighted moving average (EWMA), and a sample of daily temperatures to try it on. */
import { createRandom } from './ensembles';

/** 100 days of made-up temperatures: a slow seasonal swing plus day-to-day noise. */
export function makeTemperatureSample(seed = 5, days = 100): number[] {
  const random = createRandom(seed);
  for (let warmUp = 0; warmUp < 10; warmUp += 1) random();
  return Array.from({ length: days }, (_, day) => {
    const noise = 3.2 * (random() + random() + random() - 1.5);
    return Math.round((25 + 8 * Math.sin((day / days) * Math.PI * 1.6) + noise) * 10) / 10;
  });
}

export interface AverageStep {
  value: number;
  previous: number;
  average: number;
  corrected: number;
}

/**
 * V_t = β × V_(t−1) + (1 − β) × θ_t, starting from V_0 = 0. `corrected` divides by 1 − β^t,
 * which removes the pull towards 0 in the first steps.
 */
export function exponentialAverage(values: number[], beta: number): AverageStep[] {
  let average = 0;
  return values.map((value, index) => {
    const previous = average;
    average = beta * average + (1 - beta) * value;
    return { value, previous, average, corrected: average / (1 - beta ** (index + 1)) };
  });
}

/** How much today, yesterday, the day before, … count in today's average: (1 − β) × β^k. */
export function averageWeights(beta: number, count: number): number[] {
  return Array.from({ length: count }, (_, daysAgo) => (1 - beta) * beta ** daysAgo);
}

/** Roughly how many recent points the average behaves like: 1 ÷ (1 − β). */
export function effectiveWindow(beta: number): number {
  return 1 / (1 - beta);
}
