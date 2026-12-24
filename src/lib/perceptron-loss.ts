/**
 * One row's share of the perceptron loss: max(0, −y·f(x)).
 * y is +1 or −1, and f(x) is z = w·x + b.
 */
export function perceptronLossTerm(label: 1 | -1, z: number): number {
  return Math.max(0, -label * z);
}

/** The average loss over all rows: (1/n) Σ max(0, −yᵢ·f(xᵢ)). */
export function perceptronLoss(rows: { label: 1 | -1; z: number }[]): number {
  if (rows.length === 0) throw new Error('The loss needs at least one row.');
  return rows.reduce((sum, row) => sum + perceptronLossTerm(row.label, row.z), 0) / rows.length;
}
