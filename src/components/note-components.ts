/**
 * Components that every note can use without an import.
 * To add one: import it here, add it to the list, then write <ItsName /> in a note.
 */
import ArchitectureChangesDiagram from './diagrams/ArchitectureChangesDiagram.astro';
import BiologicalNeuronDiagram from './diagrams/BiologicalNeuronDiagram.astro';
import CombinePerceptronsDiagram from './diagrams/CombinePerceptronsDiagram.astro';
import DimensionsDiagram from './diagrams/DimensionsDiagram.astro';
import ForwardBackwardDiagram from './diagrams/ForwardBackwardDiagram.astro';
import ForwardNetworkDiagram from './diagrams/ForwardNetworkDiagram.astro';
import GradientDescentGraph from './diagrams/GradientDescentGraph.astro';
import LayerShapesDiagram from './diagrams/LayerShapesDiagram.astro';
import LineScoreDiagram from './diagrams/LineScoreDiagram.astro';
import LinearLimitDiagram from './diagrams/LinearLimitDiagram.astro';
import LogicGatesDiagram from './diagrams/LogicGatesDiagram.astro';
import LossFamiliesDiagram from './diagrams/LossFamiliesDiagram.astro';
import MistakeDistanceDiagram from './diagrams/MistakeDistanceDiagram.astro';
import ModelRecipesDiagram from './diagrams/ModelRecipesDiagram.astro';
import MultiLayerNetworkDiagram from './diagrams/MultiLayerNetworkDiagram.astro';
import OutlierPullDiagram from './diagrams/OutlierPullDiagram.astro';
import PerceptronDiagram from './diagrams/PerceptronDiagram.astro';
import ProbabilityBandsDiagram from './diagrams/ProbabilityBandsDiagram.astro';
import StepFunctionGraph from './diagrams/StepFunctionGraph.astro';
import TrainingLoopDiagram from './diagrams/TrainingLoopDiagram.astro';
import WeightMatrixDiagram from './diagrams/WeightMatrixDiagram.astro';
import DecisionBoundaryExplorer from './interactive/DecisionBoundaryExplorer.astro';
import ForwardPassCalculator from './interactive/ForwardPassCalculator.astro';
import LogLossExplorer from './interactive/LogLossExplorer.astro';
import LossTermExplorer from './interactive/LossTermExplorer.astro';
import PerceptronCombiner from './interactive/PerceptronCombiner.astro';
import PlacementPredictor from './interactive/PlacementPredictor.astro';
import RegressionLossExplorer from './interactive/RegressionLossExplorer.astro';
import BarComparison from './note-blocks/BarComparison.astro';
import Callout from './note-blocks/Callout.astro';
import Formula from './note-blocks/Formula.astro';
import NumberTiles from './note-blocks/NumberTiles.astro';
import SideBySide from './note-blocks/SideBySide.astro';
import Term from './note-blocks/Term.astro';
import TermList from './note-blocks/TermList.astro';

export const noteComponents = {
  ArchitectureChangesDiagram,
  BarComparison,
  BiologicalNeuronDiagram,
  Callout,
  CombinePerceptronsDiagram,
  DecisionBoundaryExplorer,
  DimensionsDiagram,
  Formula,
  ForwardBackwardDiagram,
  ForwardNetworkDiagram,
  ForwardPassCalculator,
  GradientDescentGraph,
  LayerShapesDiagram,
  LineScoreDiagram,
  LinearLimitDiagram,
  LogLossExplorer,
  LogicGatesDiagram,
  LossFamiliesDiagram,
  LossTermExplorer,
  MistakeDistanceDiagram,
  ModelRecipesDiagram,
  MultiLayerNetworkDiagram,
  NumberTiles,
  OutlierPullDiagram,
  PerceptronCombiner,
  PerceptronDiagram,
  PlacementPredictor,
  ProbabilityBandsDiagram,
  RegressionLossExplorer,
  SideBySide,
  StepFunctionGraph,
  Term,
  TermList,
  TrainingLoopDiagram,
  WeightMatrixDiagram,
};
