/** Maths for the vanishing gradient note: activation slopes and how a gradient changes on its way back. */

export function sigmoidSlope(z: number): number {
  const s = 1 / (1 + Math.exp(-z));
  return s * (1 - s);
}

export function tanhSlope(z: number): number {
  return 1 - Math.tanh(z) ** 2;
}

/** The slope at exactly 0 is taken as 0, as most libraries do. */
export function reluSlope(z: number): number {
  return z > 0 ? 1 : 0;
}

/**
 * The share of the output gradient that reaches each layer, when every layer multiplies it by
 * `factorPerLayer` (weight × activation slope). Index 0 is layer 1; the last layer gets all of it.
 */
export function gradientByLayer(factorPerLayer: number, layers: number): number[] {
  return Array.from({ length: layers }, (_, index) => factorPerLayer ** (layers - 1 - index));
}

export function updatedWeight(oldWeight: number, learningRate: number, gradient: number): number {
  return oldWeight - learningRate * gradient;
}

/** Three significant figures for small numbers, whole numbers for big ones: 0.00098, 0.0156, 512. */
export function formatGradient(value: number): string {
  if (value >= 10) return String(Math.round(value));
  return String(Number(value.toPrecision(3)));
}
