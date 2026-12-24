import type { Point } from './polynomial-fit';

/** Entropy of a yes/no node: 0 when it is pure and 1 for a 50/50 mix. */
export function entropy(yes: number, no: number): number {
  return [yes, no].reduce((sum, count) => {
    const share = count / (yes + no);
    // An empty class adds nothing, and log₂(0) does not exist.
    return share === 0 ? sum : sum - share * Math.log2(share);
  }, 0);
}

/** Gini impurity of a yes/no node: 0 when it is pure and 0.5 for a 50/50 mix. */
export function gini(yes: number, no: number): number {
  const total = yes + no;
  return 1 - (yes / total) ** 2 - (no / total) ** 2;
}

export interface Group {
  yes: number;
  no: number;
}

/** Impurity of the children, where a bigger child counts more. */
export function weightedImpurity(children: Group[], measure = entropy): number {
  const rows = children.reduce((sum, { yes, no }) => sum + yes + no, 0);
  return children.reduce((sum, { yes, no }) => sum + ((yes + no) / rows) * measure(yes, no), 0);
}

/** How much impurity a split removes. */
export function informationGain(children: Group[], measure = entropy): number {
  const yes = children.reduce((sum, child) => sum + child.yes, 0);
  const no = children.reduce((sum, child) => sum + child.no, 0);
  return measure(yes, no) - weightedImpurity(children, measure);
}

export interface Day {
  isSunny: boolean;
  isHomeworkDone: boolean;
  isPlaying: boolean;
}

const day = (weather: 'sunny' | 'rainy', homework: 'done' | 'not done', play: 'yes' | 'no') => ({
  isSunny: weather === 'sunny',
  isHomeworkDone: homework === 'done',
  isPlaying: play === 'yes',
});

/** The eight days from the notes: will the child play outside? */
export const DAYS: Day[] = [
  day('sunny', 'done', 'yes'),
  day('sunny', 'done', 'yes'),
  day('sunny', 'not done', 'no'),
  day('sunny', 'done', 'yes'),
  day('rainy', 'done', 'no'),
  day('rainy', 'not done', 'no'),
  day('rainy', 'done', 'no'),
  day('rainy', 'not done', 'no'),
];

/** The two groups of days that a question makes, yes answers first. */
export function splitDays(question: 'isSunny' | 'isHomeworkDone', days = DAYS): [Group, Group] {
  const count = (answer: boolean): Group => {
    const group = days.filter((row) => row[question] === answer);
    const yes = group.filter((row) => row.isPlaying).length;
    return { yes, no: group.length - yes };
  };
  return [count(true), count(false)];
}

/** The lecture's values for splitting on a number, already sorted. */
export const NUMBER_ROWS: { value: number; isYes: boolean }[] = [
  { value: 2.3, isYes: true },
  { value: 3.6, isYes: true },
  { value: 4, isYes: false },
  { value: 5.2, isYes: false },
  { value: 6.7, isYes: true },
  { value: 8.9, isYes: false },
  { value: 10.5, isYes: true },
];

/** The groups at or below a threshold, and above it. */
export function splitNumbers(threshold: number): [Group, Group] {
  const count = (rows: typeof NUMBER_ROWS): Group => {
    const yes = rows.filter((row) => row.isYes).length;
    return { yes, no: rows.length - yes };
  };
  return [
    count(NUMBER_ROWS.filter((row) => row.value <= threshold)),
    count(NUMBER_ROWS.filter((row) => row.value > threshold)),
  ];
}

export function mean(values: number[]): number {
  return values.reduce((sum, value) => sum + value, 0) / values.length;
}

/** Average squared distance from the group's own mean. */
export function variance(values: number[]): number {
  const middle = mean(values);
  return mean(values.map((value) => (value - middle) ** 2));
}

export function varianceReduction(left: number[], right: number[]): number {
  const all = [...left, ...right];
  return (
    variance(all) -
    (left.length / all.length) * variance(left) -
    (right.length / all.length) * variance(right)
  );
}

/** Years of experience against salary in thousands, from the lecture. */
export const SALARIES: Point[] = [
  { x: 2, y: 40 },
  { x: 2.5, y: 42 },
  { x: 3, y: 52 },
  { x: 4, y: 60 },
  { x: 4.5, y: 56 },
];

export interface RegressionNode {
  /** The average of the rows here, which is the prediction when this is a leaf. */
  prediction: number;
  threshold?: number;
  left?: RegressionNode;
  right?: RegressionNode;
}

/** Splits where the variance falls most, until the depth runs out or one row is left. */
export function growRegressionTree(points: Point[], depth: number): RegressionNode {
  const sorted = [...points].sort((a, b) => a.x - b.x);
  const heights = sorted.map((point) => point.y);
  const node: RegressionNode = { prediction: mean(heights) };
  if (depth === 0 || sorted.length < 2) return node;

  let best = { cut: 0, reduction: 1e-9 };
  for (let cut = 1; cut < sorted.length; cut += 1) {
    if (sorted[cut - 1]!.x === sorted[cut]!.x) continue;
    const reduction = varianceReduction(heights.slice(0, cut), heights.slice(cut));
    if (reduction > best.reduction) best = { cut, reduction };
  }
  if (best.cut === 0) return node;
  return {
    ...node,
    threshold: (sorted[best.cut - 1]!.x + sorted[best.cut]!.x) / 2,
    left: growRegressionTree(sorted.slice(0, best.cut), depth - 1),
    right: growRegressionTree(sorted.slice(best.cut), depth - 1),
  };
}

export function predictWithTree(node: RegressionNode, x: number): number {
  if (node.threshold === undefined) return node.prediction;
  return predictWithTree(x <= node.threshold ? node.left! : node.right!, x);
}

export function countLeaves(node: RegressionNode): number {
  return node.threshold === undefined ? 1 : countLeaves(node.left!) + countLeaves(node.right!);
}

/** Made-up points around three flat steps, with noise. The tree learns only from these. */
export const STEP_TRAINING: Point[] = [
  { x: 1.3, y: 3.2 },
  { x: 2.6, y: 4 },
  { x: 2.7, y: 3 },
  { x: 2.9, y: 2.6 },
  { x: 3.5, y: 6 },
  { x: 5.3, y: 6 },
  { x: 5.7, y: 6.5 },
  { x: 6.1, y: 8.1 },
  { x: 6.9, y: 5.7 },
  { x: 7.1, y: 4.5 },
  { x: 7.4, y: 6.4 },
  { x: 7.5, y: 5.6 },
  { x: 8, y: 3.7 },
  { x: 8.9, y: 4.3 },
  { x: 9, y: 5.6 },
  { x: 9.2, y: 6.5 },
];

/** Points from the same steps that the tree never sees while training. */
export const STEP_TEST: Point[] = [
  { x: 0.1, y: 3.3 },
  { x: 0.4, y: 2.9 },
  { x: 1.6, y: 3.8 },
  { x: 1.9, y: 2.8 },
  { x: 2.1, y: 2.7 },
  { x: 2.9, y: 1.5 },
  { x: 3.3, y: 9.3 },
  { x: 4.8, y: 8.4 },
  { x: 6.3, y: 7.5 },
  { x: 8, y: 4.5 },
  { x: 8.3, y: 5.9 },
  { x: 8.6, y: 4.3 },
  { x: 8.7, y: 5.2 },
  { x: 9, y: 6.2 },
  { x: 9.3, y: 5.1 },
  { x: 9.8, y: 5 },
];
