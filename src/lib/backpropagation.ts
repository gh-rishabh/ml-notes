/**
 * Backpropagation for the notes' 2-2-1 network with linear activations and MSE loss.
 * Names follow the notes: w1_21 is the layer-1 weight from input 2 to hidden node 1.
 */
export interface Parameters {
  w1_11: number;
  w1_12: number;
  w1_21: number;
  w1_22: number;
  b1_1: number;
  b1_2: number;
  w2_11: number;
  w2_21: number;
  b2_1: number;
}

export type Row = { x1: number; x2: number; y: number };

export function startingParameters(weight = 0.1, bias = 0): Parameters {
  return {
    w1_11: weight,
    w1_12: weight,
    w1_21: weight,
    w1_22: weight,
    b1_1: bias,
    b1_2: bias,
    w2_11: weight,
    w2_21: weight,
    b2_1: bias,
  };
}

/** Forward propagation: the two hidden outputs and the prediction. */
export function forward(p: Parameters, x1: number, x2: number) {
  const o11 = p.w1_11 * x1 + p.w1_21 * x2 + p.b1_1;
  const o12 = p.w1_12 * x1 + p.w1_22 * x2 + p.b1_2;
  return { o11, o12, prediction: p.w2_11 * o11 + p.w2_21 * o12 + p.b2_1 };
}

export function squaredLoss(p: Parameters, row: Row): number {
  return (row.y - forward(p, row.x1, row.x2).prediction) ** 2;
}

/** The 9 partial derivatives of (y − ŷ)², from the chain rule. They all share −2(y − ŷ). */
export function gradients(p: Parameters, row: Row): Parameters {
  const { o11, o12, prediction } = forward(p, row.x1, row.x2);
  const shared = -2 * (row.y - prediction);
  return {
    w2_11: shared * o11,
    w2_21: shared * o12,
    b2_1: shared,
    w1_11: shared * p.w2_11 * row.x1,
    w1_21: shared * p.w2_11 * row.x2,
    b1_1: shared * p.w2_11,
    w1_12: shared * p.w2_21 * row.x1,
    w1_22: shared * p.w2_21 * row.x2,
    b1_2: shared * p.w2_21,
  };
}

/** w_new = w_old − η · ∂L/∂w for every weight and bias, all from the old values. */
export function updateParameters(p: Parameters, row: Row, learningRate: number): Parameters {
  const slope = gradients(p, row);
  const updated = { ...p };
  for (const name of Object.keys(p) as (keyof Parameters)[]) {
    updated[name] = p[name] - learningRate * slope[name];
  }
  return updated;
}

/** Runs epochs over the rows, one row at a time. Returns the average loss of each epoch. */
export function train(rows: Row[], epochs: number, learningRate: number) {
  let parameters = startingParameters();
  const averageLosses: number[] = [];
  for (let epoch = 0; epoch < epochs; epoch++) {
    let total = 0;
    for (const row of rows) {
      total += squaredLoss(parameters, row);
      parameters = updateParameters(parameters, row, learningRate);
    }
    averageLosses.push(total / rows.length);
  }
  return { parameters, averageLosses };
}

/** Gradient descent on loss = b²: each step is b − η · 2b. Shows the effect of the learning rate. */
export function gradientDescentPath(start: number, learningRate: number, steps: number): number[] {
  const path = [start];
  for (let step = 0; step < steps; step++) {
    const b = path.at(-1)!;
    path.push(b - learningRate * 2 * b);
  }
  return path;
}
