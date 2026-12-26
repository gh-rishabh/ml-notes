/** Small helpers for choosing a network's settings: output size, learning-rate warm-up and early stopping. */

export type ProblemType = 'regression' | 'binary' | 'multiclass';

/** Neurons in the output layer: 1 for regression and yes/no, one per class otherwise. */
export function outputNeurons(problem: ProblemType, classes = 2): number {
  return problem === 'multiclass' ? classes : 1;
}

export interface WarmupSettings {
  peak: number;
  warmupEpochs: number;
  totalEpochs: number;
  /** The rate at epoch 0, as a share of the peak. */
  startShare?: number;
  /** The rate at the last epoch, as a share of the peak. */
  endShare?: number;
}

/** Rises in a straight line to the peak during warm-up, then falls along a smooth curve. */
export function warmupLearningRate(epoch: number, settings: WarmupSettings): number {
  const { peak, warmupEpochs, totalEpochs, startShare = 0.05, endShare = 0.1 } = settings;
  if (epoch <= warmupEpochs) return peak * (startShare + (1 - startShare) * (epoch / warmupEpochs));
  const progress = (epoch - warmupEpochs) / (totalEpochs - warmupEpochs);
  return peak * (endShare + (1 - endShare) * 0.5 * (1 + Math.cos(Math.PI * progress)));
}

/**
 * Sample loss curves: training loss keeps falling, validation loss falls and then rises again as
 * the model starts to overfit.
 */
export function sampleLossCurves(epochs: number): { training: number; validation: number }[] {
  return Array.from({ length: epochs + 1 }, (_, epoch) => ({
    training: 0.15 + 0.85 * Math.exp(-epoch / 6),
    validation: 0.25 + 0.75 * Math.exp(-epoch / 5) + 0.006 * epoch + 0.008 * Math.sin(epoch * 1.7),
  }));
}

/**
 * Stops when the loss has not beaten its best for `patience` epochs in a row, and reports which
 * epoch was best.
 */
export function earlyStopping(
  losses: number[],
  patience: number,
): { bestEpoch: number; stopEpoch: number } {
  let bestEpoch = 0;
  for (let epoch = 1; epoch < losses.length; epoch += 1) {
    if (losses[epoch]! < losses[bestEpoch]!) bestEpoch = epoch;
    if (epoch - bestEpoch >= patience) return { bestEpoch, stopEpoch: epoch };
  }
  return { bestEpoch, stopEpoch: losses.length - 1 };
}
