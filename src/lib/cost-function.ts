/** The lecture's three points. They sit exactly on y = x, so θ₁ = 1 is perfect. */
export const LECTURE_POINTS = [
  { x: 1, y: 1 },
  { x: 2, y: 2 },
  { x: 3, y: 3 },
];

/** J(θ₁) = 1/2m Σ (θ₁x − y)², with θ₀ kept at 0. */
export function costOfSlope(slope: number): number {
  const total = LECTURE_POINTS.reduce((sum, { x, y }) => sum + (slope * x - y) ** 2, 0);
  return total / (2 * LECTURE_POINTS.length);
}

/** ∂J/∂θ₁ = 1/m Σ (θ₁x − y)x, how steep the cost curve is at this θ₁. */
export function costGradient(slope: number): number {
  const total = LECTURE_POINTS.reduce((sum, { x, y }) => sum + (slope * x - y) * x, 0);
  return total / LECTURE_POINTS.length;
}

/** One step of gradient descent: θ₁ := θ₁ − α · ∂J/∂θ₁ */
export function takeDescentStep(slope: number, learningRate: number): number {
  return slope - learningRate * costGradient(slope);
}
