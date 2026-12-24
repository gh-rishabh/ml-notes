import { describe, expect, it } from 'vitest';
import { predictPrice, priceParts } from '../src/lib/house-price';

const house = { rooms: 3, size: 1200, location: 7 };

describe('house price with three features', () => {
  it('gives the price worked out in the notes', () => {
    expect(priceParts(house)).toEqual({ base: 10, rooms: 15, size: 48, location: 21 });
    expect(predictPrice(house)).toBeCloseTo(94);
  });

  it('changes by one coefficient when one feature goes up by 1 and the others stay fixed', () => {
    expect(predictPrice({ ...house, rooms: 4 }) - predictPrice(house)).toBeCloseTo(5);
    expect(predictPrice({ ...house, location: 8 }) - predictPrice(house)).toBeCloseTo(3);
    expect(predictPrice({ ...house, size: 1300 }) - predictPrice(house)).toBeCloseTo(4);
  });
});
