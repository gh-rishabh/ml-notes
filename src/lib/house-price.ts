export interface House {
  rooms: number;
  /** Square feet. */
  size: number;
  /** A score from 1 to 10, because the model needs a number. */
  location: number;
}

/** Made-up θ values for the notes, in lakh rupees. */
export const HOUSE_PRICE_MODEL = { base: 10, rooms: 5, size: 0.04, location: 3 };

/** What each part adds to the price: θ₀, θ₁x₁, θ₂x₂ and θ₃x₃. */
export function priceParts(house: House) {
  return {
    base: HOUSE_PRICE_MODEL.base,
    rooms: HOUSE_PRICE_MODEL.rooms * house.rooms,
    size: HOUSE_PRICE_MODEL.size * house.size,
    location: HOUSE_PRICE_MODEL.location * house.location,
  };
}

/** ŷ = θ₀ + θ₁x₁ + θ₂x₂ + θ₃x₃ */
export function predictPrice(house: House): number {
  return Object.values(priceParts(house)).reduce((sum, part) => sum + part, 0);
}
