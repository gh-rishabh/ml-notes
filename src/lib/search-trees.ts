import { euclideanDistance, type Place } from './knn';

/** The six points from the lecture. */
export const KD_POINTS: Place[] = [
  { x: 7, y: 2 },
  { x: 5, y: 4 },
  { x: 9, y: 6 },
  { x: 2, y: 3 },
  { x: 4, y: 7 },
  { x: 8, y: 1 },
];

export interface KdNode {
  point: Place;
  /** The feature this node splits on: f1 is x and f2 is y. */
  axis: 'x' | 'y';
  left?: KdNode;
  right?: KdNode;
}

/** Sorts on one feature, splits at the first point at or above the median, then switches feature. */
export function buildKdTree(points: Place[], axis: 'x' | 'y' = 'x'): KdNode | undefined {
  if (points.length === 0) return undefined;
  const sorted = [...points].sort((a, b) => a[axis] - b[axis]);
  const middle = Math.floor(sorted.length / 2);
  const nextAxis = axis === 'x' ? 'y' : 'x';
  return {
    point: sorted[middle]!,
    axis,
    left: buildKdTree(sorted.slice(0, middle), nextAxis),
    right: buildKdTree(sorted.slice(middle + 1), nextAxis),
  };
}

export interface SearchResult<T> {
  nearest: T;
  distance: number;
  /** Points whose distance was calculated, in order. */
  checked: T[];
}

export function searchKdTree(root: KdNode, target: Place): SearchResult<Place> {
  let nearest = root.point;
  let distance = Infinity;
  const checked: Place[] = [];

  const visit = (node?: KdNode) => {
    if (!node) return;
    checked.push(node.point);
    const here = euclideanDistance(node.point, target);
    if (here < distance) {
      distance = here;
      nearest = node.point;
    }
    const toLine = target[node.axis] - node.point[node.axis];
    visit(toLine < 0 ? node.left : node.right);
    // Backtracking: the other side can only win if the split line is closer than the best so far.
    if (Math.abs(toLine) < distance) visit(toLine < 0 ? node.right : node.left);
  };
  visit(root);
  return { nearest, distance, checked };
}

export interface NumberedPoint extends Place {
  number: number;
}

export interface Ball {
  name: string;
  centre: Place;
  radius: number;
  points: NumberedPoint[];
  children: Ball[];
}

function makeBall(name: string, points: NumberedPoint[], children: Ball[] = []): Ball {
  const centre = {
    x: points.reduce((sum, p) => sum + p.x, 0) / points.length,
    y: points.reduce((sum, p) => sum + p.y, 0) / points.length,
  };
  // A big ball reaches around its small balls whole, so they are truly nested.
  const radius =
    children.length > 0
      ? Math.max(...children.map((ball) => euclideanDistance(ball.centre, centre) + ball.radius))
      : Math.max(...points.map((point) => euclideanDistance(point, centre)));
  return { name, centre, radius, points, children };
}

const numbered = (number: number, x: number, y: number): NumberedPoint => ({ number, x, y });
const joinBalls = (name: string, first: Ball, second: Ball) =>
  makeBall(name, [...first.points, ...second.points], [first, second]);

/** Nine made-up points in the groups from the notes: G5 holds G1 and G2, and G6 holds G3 and G4. */
export const BALL_TREE: Ball = joinBalls(
  'all',
  joinBalls(
    'G5',
    makeBall('G1', [numbered(1, 1.4, 7.1), numbered(2, 2.8, 7.9)]),
    makeBall('G2', [numbered(3, 2.6, 4), numbered(4, 4, 4.7)]),
  ),
  joinBalls(
    'G6',
    makeBall('G3', [numbered(5, 8.3, 7.8), numbered(6, 9.7, 8), numbered(7, 9.2, 6.6)]),
    makeBall('G4', [numbered(8, 8.9, 3), numbered(9, 10.3, 3.8)]),
  ),
);

/** How far the target is from the nearest edge of a ball. It is 0 when the target is inside. */
export function distanceToEdge(ball: Ball, target: Place): number {
  return Math.max(0, euclideanDistance(ball.centre, target) - ball.radius);
}

export function searchBallTree(
  root: Ball,
  target: Place,
): SearchResult<NumberedPoint> & { skipped: string[] } {
  let nearest = root.points[0]!;
  let distance = Infinity;
  const checked: NumberedPoint[] = [];
  const skipped: string[] = [];

  const visit = (ball: Ball) => {
    if (distanceToEdge(ball, target) >= distance) {
      skipped.push(ball.name);
      return;
    }
    if (ball.children.length > 0) {
      // Trying the closer ball first gives a good distance early, so more can be skipped.
      [...ball.children]
        .sort(
          (a, b) =>
            distanceToEdge(a, target) - distanceToEdge(b, target) ||
            euclideanDistance(a.centre, target) - euclideanDistance(b.centre, target),
        )
        .forEach(visit);
      return;
    }
    for (const point of ball.points) {
      checked.push(point);
      const here = euclideanDistance(point, target);
      if (here < distance) {
        distance = here;
        nearest = point;
      }
    }
  };
  visit(root);
  return { nearest, distance, checked, skipped };
}
