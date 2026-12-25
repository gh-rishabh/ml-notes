export interface Student {
  study: 'High' | 'Low';
  attendance: 'High' | 'Low';
  sleep: 'Good' | 'Poor';
}

export type Subject = keyof Student;

/** The six students from the notes, S1 to S6. */
export const STUDENTS: (Student & { isPass: boolean })[] = [
  { study: 'High', attendance: 'High', sleep: 'Good', isPass: true },
  { study: 'High', attendance: 'Low', sleep: 'Good', isPass: true },
  { study: 'Low', attendance: 'High', sleep: 'Good', isPass: true },
  { study: 'Low', attendance: 'Low', sleep: 'Poor', isPass: false },
  { study: 'High', attendance: 'Low', sleep: 'Poor', isPass: false },
  { study: 'Low', attendance: 'Low', sleep: 'Good', isPass: false },
];

/** Row numbers in each tree's random sample. */
export const STUDENT_SAMPLES = [
  [1, 1, 2, 4, 5, 6],
  [2, 3, 3, 4, 6, 6],
  [1, 3, 4, 5, 5, 6],
];

/** Each answer leads to another question, or to pass (true) or fail (false). */
interface Question {
  asks: Subject;
  answers: Record<string, Question | boolean>;
}

/** The three trees from the notes. */
export const STUDENT_TREES: Question[] = [
  {
    asks: 'study',
    answers: { High: { asks: 'sleep', answers: { Good: true, Poor: false } }, Low: false },
  },
  {
    asks: 'attendance',
    answers: { Low: { asks: 'study', answers: { High: true, Low: false } }, High: true },
  },
  {
    asks: 'sleep',
    answers: { Good: { asks: 'attendance', answers: { High: true, Low: false } }, Poor: false },
  },
];

/** The questions one tree asks about a student, in order, and its answer. */
export function askTree(tree: Question, student: Student): { path: Subject[]; isPass: boolean } {
  const path: Subject[] = [];
  let next: Question | boolean = tree;
  while (typeof next !== 'boolean') {
    path.push(next.asks);
    next = next.answers[student[next.asks]]!;
  }
  return { path, isPass: next };
}

export function countPassVotes(student: Student): number {
  return STUDENT_TREES.filter((tree) => askTree(tree, student).isPass).length;
}

/** The chance that one row is never picked when a sample of the same size is drawn. */
export function leftOutShare(rows: number): number {
  return (1 - 1 / rows) ** rows;
}

/** Picks some different features at random, as a tree does at every split. */
export function pickFeatures(total: number, count: number, random: () => number): number[] {
  const left = Array.from({ length: total }, (_, index) => index);
  return Array.from(
    { length: count },
    () => left.splice(Math.floor(random() * left.length), 1)[0]!,
  );
}

/**
 * Variance of the average of many trees, as a share of one tree's variance.
 * The shared part stays however many trees there are. Only the other part shrinks.
 */
export function forestVariance(trees: number, correlation: number) {
  return { shared: correlation, shrinking: (1 - correlation) / trees };
}
