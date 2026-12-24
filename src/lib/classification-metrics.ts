/** The four boxes of a confusion matrix. */
export interface Counts {
  truePositives: number;
  falsePositives: number;
  falseNegatives: number;
  trueNegatives: number;
}

const RIPE = 30;
const UNRIPE = 70;
const countsFrom = (truePositives: number, falsePositives: number): Counts => ({
  truePositives,
  falsePositives,
  falseNegatives: RIPE - truePositives,
  trueNegatives: UNRIPE - falsePositives,
});

/** The mango-sorting machine from the notes, 30 ripe and 70 unripe, from loose to strict. */
export const MANGO_THRESHOLDS: { threshold: number; counts: Counts }[] = [
  { threshold: 0.1, counts: countsFrom(30, 63) },
  { threshold: 0.3, counts: countsFrom(28, 35) },
  { threshold: 0.5, counts: countsFrom(25, 15) },
  { threshold: 0.7, counts: countsFrom(20, 7) },
  { threshold: 0.9, counts: countsFrom(12, 2) },
];

export function accuracy(counts: Counts): number {
  const right = counts.truePositives + counts.trueNegatives;
  return right / (right + counts.falsePositives + counts.falseNegatives);
}

export function precision({ truePositives, falsePositives }: Counts): number {
  return truePositives / (truePositives + falsePositives);
}

/** Recall is also the true positive rate. */
export function recall({ truePositives, falseNegatives }: Counts): number {
  return truePositives / (truePositives + falseNegatives);
}

export function falsePositiveRate({ falsePositives, trueNegatives }: Counts): number {
  return falsePositives / (falsePositives + trueNegatives);
}

/** Fβ = (1 + β²)PR / (β²P + R) */
export function fBeta(counts: Counts, beta: number): number {
  const p = precision(counts);
  const r = recall(counts);
  return ((1 + beta ** 2) * p * r) / (beta ** 2 * p + r);
}

export interface RocPoint {
  falsePositiveRate: number;
  truePositiveRate: number;
}

/** Area under straight lines between the points, which must go from left to right. */
export function areaUnderCurve(points: RocPoint[]): number {
  return points.slice(1).reduce((area, point, index) => {
    const before = points[index]!;
    const width = point.falsePositiveRate - before.falsePositiveRate;
    return area + (width * (point.truePositiveRate + before.truePositiveRate)) / 2;
  }, 0);
}

/** The five mango thresholds as a curve, with the two corners every ROC curve starts and ends at. */
export const MANGO_ROC_CURVE: RocPoint[] = [
  { falsePositiveRate: 0, truePositiveRate: 0 },
  ...MANGO_THRESHOLDS.map(({ counts }) => ({
    falsePositiveRate: falsePositiveRate(counts),
    truePositiveRate: recall(counts),
  })).reverse(),
  { falsePositiveRate: 1, truePositiveRate: 1 },
];

/** Ten made-up mangoes with the ripeness score a model gave them. */
export const RIPE_SCORES = [0.95, 0.85, 0.75, 0.6, 0.35];
export const UNRIPE_SCORES = [0.7, 0.45, 0.3, 0.2, 0.1];

export function rocPointAt(threshold: number): RocPoint {
  const share = (scores: number[]) =>
    scores.filter((score) => score >= threshold - 1e-9).length / scores.length;
  return { truePositiveRate: share(RIPE_SCORES), falsePositiveRate: share(UNRIPE_SCORES) };
}

/** The ROC curve of the ten mangoes: one point for each score, used as the threshold. */
export const TEN_MANGO_CURVE: RocPoint[] = [
  { falsePositiveRate: 0, truePositiveRate: 0 },
  ...[...RIPE_SCORES, ...UNRIPE_SCORES].sort((a, b) => b - a).map(rocPointAt),
];

/** AUC as a chance: the share of ripe and unripe pairs where the ripe one scores higher. */
export function shareOfPairsWon(positives: number[], negatives: number[]): number {
  const won = positives.flatMap((p) => negatives.map((n) => (p > n ? 1 : p === n ? 0.5 : 0)));
  return won.reduce<number>((sum, value) => sum + value, 0) / won.length;
}
