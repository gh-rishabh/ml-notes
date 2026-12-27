/** LeNet-5 as it is usually built in Keras today: every layer's output shape and learned parameters. */
import { convolutionParameterCount } from './convolution';
import { outputSize } from './padding-and-strides';

export type LayerKind = 'input' | 'convolution' | 'pooling' | 'flatten' | 'dense';

export interface LayerStep {
  name: string;
  kind: LayerKind;
  shape: number[];
  parameters: number;
  detail: string;
}

/** Weights plus biases of a fully connected layer. */
export function denseParameterCount(inputs: number, units: number): number {
  return inputs * units + units;
}

export function buildLeNet(): LayerStep[] {
  const steps: LayerStep[] = [
    {
      name: 'Input',
      kind: 'input',
      shape: [32, 32, 1],
      parameters: 0,
      detail: 'A 32 × 32 greyscale picture of a handwritten digit: 1 channel.',
    },
  ];
  const last = () => steps.at(-1)!;

  const convolution = (name: string, filters: number) => {
    const [side, , channels] = last().shape as [number, number, number];
    const next = outputSize(side, 5);
    steps.push({
      name,
      kind: 'convolution',
      shape: [next, next, filters],
      parameters: convolutionParameterCount(5, channels, filters),
      detail: `${filters} filters of 5 × 5, each 5 × 5 × ${channels} deep, then tanh. Side: ${side} − 5 + 1 = ${next}. Parameters: (5 × 5 × ${channels} + 1) × ${filters} = ${convolutionParameterCount(5, channels, filters).toLocaleString('en-GB')}.`,
    });
  };
  const pooling = (name: string) => {
    const [side, , depth] = last().shape as [number, number, number];
    const next = outputSize(side, 2, 0, 2);
    steps.push({
      name,
      kind: 'pooling',
      shape: [next, next, depth],
      parameters: 0,
      detail: `Average pooling, 2 × 2 with stride 2, on each of the ${depth} maps: ${side} becomes ${next}. No parameters.`,
    });
  };
  const dense = (name: string, units: number, activation: string) => {
    const inputs = last().shape[0]!;
    steps.push({
      name,
      kind: 'dense',
      shape: [units],
      parameters: denseParameterCount(inputs, units),
      detail: `Fully connected, ${units} neurons, ${activation}. Parameters: ${inputs} × ${units} weights + ${units} biases = ${denseParameterCount(inputs, units).toLocaleString('en-GB')}.`,
    });
  };

  convolution('Conv 1', 6);
  pooling('Pool 1');
  convolution('Conv 2', 16);
  pooling('Pool 2');
  const [side, , depth] = last().shape as [number, number, number];
  steps.push({
    name: 'Flatten',
    kind: 'flatten',
    shape: [side * side * depth],
    parameters: 0,
    detail: `The ${side} × ${side} × ${depth} volume becomes one list of ${side * side * depth} numbers. No parameters.`,
  });
  dense('Dense 120', 120, 'tanh');
  dense('Dense 84', 84, 'tanh');
  dense('Output', 10, 'softmax, one neuron per digit');
  return steps;
}

export const LENET = buildLeNet();

export function totalParameters(steps: LayerStep[]): number {
  return steps.reduce((sum, step) => sum + step.parameters, 0);
}
