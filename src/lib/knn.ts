export interface Place {
  x: number;
  y: number;
}

export interface Fruit extends Place {
  kind: 'apple' | 'orange';
}

const apple = (x: number, y: number): Fruit => ({ x, y, kind: 'apple' });
const orange = (x: number, y: number): Fruit => ({ x, y, kind: 'orange' });

/** Made-up fruits, with weight (x) and size (y) both scaled to run from 0 to 10. */
export const FRUITS: Fruit[] = [
  apple(3.8, 5),
  apple(4, 6.1),
  apple(5.3, 6.6),
  apple(2.5, 6.3),
  apple(2, 5),
  apple(3, 7.6),
  apple(1.6, 7),
  apple(2.4, 8.4),
  apple(4.3, 8.2),
  orange(5.9, 5),
  orange(5.9, 4),
  orange(7.4, 3.6),
  orange(8, 5.2),
  orange(7, 2.2),
  orange(8.6, 3.2),
  orange(8.3, 6.3),
];

/** Straight-line distance. */
export function euclideanDistance(a: Place, b: Place): number {
  return Math.hypot(b.x - a.x, b.y - a.y);
}

/** Distance along the grid, like a taxi on city streets. */
export function manhattanDistance(a: Place, b: Place): number {
  return Math.abs(b.x - a.x) + Math.abs(b.y - a.y);
}

export function findNearest<T extends Place>(points: T[], target: Place, k: number): T[] {
  return [...points]
    .sort((a, b) => euclideanDistance(a, target) - euclideanDistance(b, target))
    .slice(0, k);
}

/** How many of the K nearest fruits are of each kind. */
export function countVotes(target: Place, k: number): { apples: number; oranges: number } {
  const apples = findNearest(FRUITS, target, k).filter((fruit) => fruit.kind === 'apple').length;
  return { apples, oranges: k - apples };
}
