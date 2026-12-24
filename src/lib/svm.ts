export interface Animal {
  weight: number;
  height: number;
  /** −1 is a cat and +1 is a dog. */
  label: -1 | 1;
}

const cat = (weight: number, height: number): Animal => ({ weight, height, label: -1 });
const dog = (weight: number, height: number): Animal => ({ weight, height, label: 1 });

/** Made-up animals. The closest cat (8 kg) and dog (10 kg) make the margin 2 kg wide. */
export const ANIMALS: Animal[] = [
  cat(3, 23),
  cat(4, 26),
  cat(5, 24),
  cat(6, 28),
  cat(4.5, 30),
  cat(8, 29),
  dog(10, 29),
  dog(13, 34),
  dog(14, 27),
  dog(16, 36),
  dog(18, 31),
  dog(20, 35),
  dog(12, 37),
];

export const CHIHUAHUA = dog(2, 20);

/** A normal cat the model has not seen. A very strict C gets it wrong. */
export const NEW_CAT = cat(7.5, 24);

/** The line w₁ · weight + w₂ · height + b = 0. */
export interface Boundary {
  w1: number;
  w2: number;
  b: number;
}

export function decisionValue({ w1, w2, b }: Boundary, animal: Animal): number {
  return w1 * animal.weight + w2 * animal.height + b;
}

/** 2 / ‖w‖ */
export function marginWidth({ w1, w2 }: Boundary): number {
  return 2 / Math.hypot(w1, w2);
}

/** ξ = max(0, 1 − y(wᵀx + b)), how far a point breaks the margin rule. */
export function slack(boundary: Boundary, animal: Animal): number {
  return Math.max(0, 1 - animal.label * decisionValue(boundary, animal));
}

/** Lowest point of a cost with one valley, by cutting the range by a third each time. */
function findLowest(cost: (value: number) => number, from: number, to: number): number {
  let low = from;
  let high = to;
  for (let round = 0; round < 60; round += 1) {
    const third = (high - low) / 3;
    if (cost(low + third) < cost(high - third)) high -= third;
    else low += third;
  }
  return (low + high) / 2;
}

/** The candidate with the smallest cost. When several tie, it returns the middle of them. */
function pickBest(candidates: number[], cost: (value: number) => number) {
  const costs = candidates.map(cost);
  const lowest = Math.min(...costs);
  const tied = candidates.filter((_, index) => costs[index]! < lowest + 1e-9);
  return { value: (Math.min(...tied) + Math.max(...tied)) / 2, cost: lowest };
}

/**
 * Soft-margin SVM: the smallest ‖w‖²/2 + C Σ ξ. The cost has one valley, so a plain nested
 * search is enough for a few animals, and no library is needed.
 */
export function fitSoftMargin(animals: Animal[], c: number): Boundary {
  const bestIntercept = (w1: number, w2: number) =>
    pickBest(
      // For a fixed w the cost can only turn where some point sits exactly on its marginal line.
      animals.map((a) => a.label - w1 * a.weight - w2 * a.height),
      (b) =>
        (w1 ** 2 + w2 ** 2) / 2 +
        c * animals.reduce((sum, animal) => sum + slack({ w1, w2, b }, animal), 0),
    );
  const bestSecond = (w1: number) => findLowest((w2) => bestIntercept(w1, w2).cost, -2, 2);
  const w1 = findLowest((value) => bestIntercept(value, bestSecond(value)).cost, -2, 2);
  const w2 = bestSecond(w1);
  return { w1, w2, b: bestIntercept(w1, w2).value };
}

/**
 * The margin a hand-placed line gets: twice the distance to the closest animal.
 * `position` is the weight where the line crosses a height of 29 cm, and `tilt` is in degrees.
 */
export function measureLine(position: number, tilt: number) {
  const angle = (tilt * Math.PI) / 180;
  const distances = ANIMALS.map(
    (animal) =>
      animal.label *
      ((animal.weight - position) * Math.cos(angle) + (animal.height - 29) * Math.sin(angle)),
  );
  return {
    mistakes: distances.filter((distance) => distance < -1e-9).length,
    margin: Math.max(0, 2 * Math.min(...distances)),
  };
}

export interface Delivery {
  distance: number;
  minutes: number;
}

/** Made-up deliveries. With ε = 5 the best line is 10 + 4 × distance. */
export const DELIVERIES: Delivery[] = [
  { distance: 1, minutes: 16 },
  { distance: 2, minutes: 13 },
  { distance: 3, minutes: 17 },
  { distance: 4, minutes: 28 },
  { distance: 5, minutes: 33 },
  { distance: 5, minutes: 42 },
  { distance: 6, minutes: 31 },
  { distance: 7, minutes: 40 },
  { distance: 8, minutes: 47 },
];

/** ξ = how many minutes a delivery lies beyond the tube. */
export function tubeSlack(line: { w: number; b: number }, epsilon: number, d: Delivery): number {
  return Math.max(0, Math.abs(d.minutes - line.w * d.distance - line.b) - epsilon);
}

/** Support vector regression: the smallest w²/2 + C Σ ξ. */
export function fitTube(epsilon: number, c = 1): { w: number; b: number } {
  const bestIntercept = (w: number) =>
    pickBest(
      DELIVERIES.flatMap((d) => [-epsilon, epsilon].map((e) => d.minutes - w * d.distance + e)),
      (b) =>
        w ** 2 / 2 + c * DELIVERIES.reduce((sum, d) => sum + tubeSlack({ w, b }, epsilon, d), 0),
    );
  const w = findLowest((value) => bestIntercept(value).cost, -10, 10);
  return { w, b: bestIntercept(w).value };
}

/** The new feature that lifts hot and cold away from comfortable. */
export function liftTemperature(temperature: number): number {
  return (temperature - 23) ** 2;
}
