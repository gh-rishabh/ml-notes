/**
 * Very simplified models of the cells Hubel and Wiesel found in the visual cortex: simple cells that
 * prefer one edge angle in one small patch, and complex cells that take the strongest of several.
 */

export const PREFERRED_ANGLES = [0, 45, 90, 135];

/** Angles of a line repeat every 180°, so 10° and 170° are only 20° apart. */
export function angleBetween(first: number, second: number): number {
  const difference = Math.abs((((first - second) % 180) + 180) % 180);
  return Math.min(difference, 180 - difference);
}

/** How strongly a cell that prefers `preferred` fires for a bar at `angle`: 1 at its angle, 0 at right angles (cos²). */
export function orientationResponse(angle: number, preferred: number): number {
  return Math.cos((angleBetween(angle, preferred) * Math.PI) / 180) ** 2;
}

export interface ReceptiveField {
  from: number;
  to: number;
}

/** A simple cell that likes vertical bars fires only while the bar is inside its small field, most at the centre. */
export function simpleCellResponse(barPosition: number, field: ReceptiveField): number {
  const centre = (field.from + field.to) / 2;
  const halfWidth = (field.to - field.from) / 2;
  const distance = Math.abs(barPosition - centre);
  return distance < halfWidth ? Math.cos(((distance / halfWidth) * Math.PI) / 2) ** 2 : 0;
}

/** A complex cell keeps the strongest of its simple cells, so the bar can be anywhere in its big field. */
export function complexCellResponse(barPosition: number, fields: ReceptiveField[]): number {
  return Math.max(...fields.map((field) => simpleCellResponse(barPosition, field)));
}
