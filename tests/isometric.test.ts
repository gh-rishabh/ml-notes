import { describe, expect, it } from 'vitest';
import { boxFaces, line, polygon, projectPoint } from '../src/lib/isometric';

describe('isometric drawing', () => {
  it('puts 0,0,0 in the middle, and z goes up', () => {
    expect(projectPoint([0, 0, 0])).toEqual({ x: 120, y: 160 });
    expect(projectPoint([0, 0, 40])).toEqual({ x: 120, y: 120 });
  });

  it('sends x to the lower right and y to the lower left', () => {
    expect(projectPoint([10, 0, 0])).toEqual({ x: 128.7, y: 165 });
    expect(projectPoint([0, 10, 0])).toEqual({ x: 111.3, y: 165 });
  });

  it('closes a polygon but not a line', () => {
    const points = [
      [0, 0, 0],
      [0, 0, 10],
    ] as const;
    expect(line(points)).toBe('M120 160L120 150');
    expect(polygon(points)).toBe('M120 160L120 150Z');
  });

  it('draws the top of a box at its height', () => {
    expect(boxFaces(0, 0, 0, 10, 10, 20).top.startsWith('M120 140L')).toBe(true);
  });
});
