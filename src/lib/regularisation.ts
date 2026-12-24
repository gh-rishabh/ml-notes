/** The four Lasso coefficients from the lecture, before any penalty. */
export const LECTURE_COEFFICIENTS = [0.65, 0.72, 0.34, 0.12];

/**
 * What each penalty does to one coefficient, in the simple case where the features are scaled
 * and not correlated. Then MSE + penalty can be solved for each coefficient by itself.
 */

/** Smallest (θ − start)² + λθ². The coefficient is divided, so it never reaches 0. */
export function shrinkWithRidge(start: number, penalty: number): number {
  return start / (1 + penalty);
}

/** Smallest (θ − start)² + λ|θ|. A fixed amount is taken off, and it stops at exactly 0. */
export function shrinkWithLasso(start: number, penalty: number): number {
  return Math.sign(start) * Math.max(0, Math.abs(start) - penalty / 2);
}
