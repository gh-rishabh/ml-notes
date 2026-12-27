import { describe, expect, it } from 'vitest';
import {
  angleBetween,
  complexCellResponse,
  orientationResponse,
  simpleCellResponse,
} from '../src/lib/visual-cells';

describe('orientation cells', () => {
  it('treats line angles as repeating every 180°', () => {
    expect(angleBetween(10, 170)).toBe(20);
    expect(angleBetween(0, 180)).toBe(0);
  });

  it('fire fully at their own angle, half at 45° away, and not at all at right angles', () => {
    expect(orientationResponse(90, 90)).toBeCloseTo(1);
    expect(orientationResponse(45, 90)).toBeCloseTo(0.5);
    expect(orientationResponse(0, 90)).toBeCloseTo(0);
  });
});

describe('simple and complex cells', () => {
  const fields = [
    { from: 0, to: 30 },
    { from: 35, to: 65 },
    { from: 70, to: 100 },
  ];

  it('a simple cell fires only inside its small field', () => {
    expect(simpleCellResponse(15, fields[0]!)).toBeCloseTo(1);
    expect(simpleCellResponse(50, fields[0]!)).toBe(0);
  });

  it('a complex cell fires for the bar anywhere in its big field', () => {
    for (const position of [15, 50, 85])
      expect(complexCellResponse(position, fields)).toBeCloseTo(1);
  });
});
