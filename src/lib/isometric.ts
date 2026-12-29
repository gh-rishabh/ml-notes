/**
 * Small tools for the 3D block drawings. A point is x (to the lower right), y (to the lower left)
 * and z (up). The drawing area is 240 wide and 240 high. 0,0,0 is the middle of a block's top.
 */
export type Point3 = readonly [x: number, y: number, z: number];

const ORIGIN = { x: 120, y: 160 };
/** The slopes of an isometric drawing: cos 30° and sin 30°. */
const ACROSS = 0.866;
const DOWN = 0.5;

const round = (value: number) => Math.round(value * 10) / 10;

/** Where a 3D point lands on the flat drawing. */
export function projectPoint([x, y, z]: Point3) {
  return {
    x: round(ORIGIN.x + (x - y) * ACROSS),
    y: round(ORIGIN.y + (x + y) * DOWN - z),
  };
}

/** An SVG path through the points. */
export function line(points: readonly Point3[]): string {
  const places = points.map((point) => {
    const { x, y } = projectPoint(point);
    return `${x} ${y}`;
  });
  return `M${places.join('L')}`;
}

/** The same path, joined back to its start. */
export const polygon = (points: readonly Point3[]): string => `${line(points)}Z`;

/** The three sides of a box that can be seen. */
export function boxFaces(
  x: number,
  y: number,
  z: number,
  width: number,
  depth: number,
  height: number,
) {
  const [right, front, top] = [x + width, y + depth, z + height];
  return {
    top: polygon([
      [x, y, top],
      [right, y, top],
      [right, front, top],
      [x, front, top],
    ]),
    left: polygon([
      [x, front, top],
      [right, front, top],
      [right, front, z],
      [x, front, z],
    ]),
    right: polygon([
      [right, y, top],
      [right, front, top],
      [right, front, z],
      [right, y, z],
    ]),
  };
}
