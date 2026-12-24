import { fitPolynomial, polynomialErrors, TRAINING_POINTS, type Point } from './polynomial-fit';
import { rootMeanSquaredError } from './regression-metrics';

/** How many rows train and validate in each experiment. Folds differ by one row when K does not divide evenly. */
export function foldSizes(rows: number, folds: number): { train: number; validate: number } {
  const validate = Math.round(rows / folds);
  return { train: rows - validate, validate };
}

/** Puts every K-th point in the same fold, so each fold covers the whole range of x. */
export function splitIntoFolds(points: Point[], folds: number): Point[][] {
  return Array.from({ length: folds }, (_, fold) =>
    points.filter((_, index) => index % folds === fold),
  );
}

/** The validation error of each experiment, for a polynomial of this degree. */
export function crossValidateDegree(degree: number, folds = 5): number[] {
  const groups = splitIntoFolds(TRAINING_POINTS, folds);
  return groups.map((validation, fold) => {
    const training = groups.filter((_, index) => index !== fold).flat();
    return rootMeanSquaredError(polynomialErrors(fitPolynomial(training, degree), validation));
  });
}

export function averageScore(scores: number[]): number {
  return scores.reduce((sum, score) => sum + score, 0) / scores.length;
}
