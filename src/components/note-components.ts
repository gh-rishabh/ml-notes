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
import MistakeDistanceDiagram from './diagrams/MistakeDistanceDiagram.astro';
import ModelRecipesDiagram from './diagrams/ModelRecipesDiagram.astro';
import MultiLayerNetworkDiagram from './diagrams/MultiLayerNetworkDiagram.astro';
import PerceptronDiagram from './diagrams/PerceptronDiagram.astro';
import ProbabilityBandsDiagram from './diagrams/ProbabilityBandsDiagram.astro';
import StepFunctionGraph from './diagrams/StepFunctionGraph.astro';
import WeightMatrixDiagram from './diagrams/WeightMatrixDiagram.astro';
import DecisionBoundaryExplorer from './interactive/DecisionBoundaryExplorer.astro';
import ForwardPassCalculator from './interactive/ForwardPassCalculator.astro';
import LossTermExplorer from './interactive/LossTermExplorer.astro';
import PerceptronCombiner from './interactive/PerceptronCombiner.astro';
import PlacementPredictor from './interactive/PlacementPredictor.astro';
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
  LogicGatesDiagram,
  LossTermExplorer,
  MistakeDistanceDiagram,
  ModelRecipesDiagram,
  MultiLayerNetworkDiagram,
  NumberTiles,
  PerceptronCombiner,
  PerceptronDiagram,
  PlacementPredictor,
  ProbabilityBandsDiagram,
  SideBySide,
  StepFunctionGraph,
  Term,
  TermList,
  WeightMatrixDiagram,
};
