/**
 * Components that every note can use without an import.
 * To add one: import it here, add it to the list, then write <ItsName /> in a note.
 */
import BiologicalNeuronDiagram from './diagrams/BiologicalNeuronDiagram.astro';
import DimensionsDiagram from './diagrams/DimensionsDiagram.astro';
import LinearLimitDiagram from './diagrams/LinearLimitDiagram.astro';
import PerceptronDiagram from './diagrams/PerceptronDiagram.astro';
import StepFunctionGraph from './diagrams/StepFunctionGraph.astro';
import DecisionBoundaryExplorer from './interactive/DecisionBoundaryExplorer.astro';
import PlacementPredictor from './interactive/PlacementPredictor.astro';
import BarComparison from './note-blocks/BarComparison.astro';
import Callout from './note-blocks/Callout.astro';
import Formula from './note-blocks/Formula.astro';
import NumberTiles from './note-blocks/NumberTiles.astro';
import SideBySide from './note-blocks/SideBySide.astro';
import Term from './note-blocks/Term.astro';
import TermList from './note-blocks/TermList.astro';

export const noteComponents = {
  BarComparison,
  BiologicalNeuronDiagram,
  Callout,
  DecisionBoundaryExplorer,
  DimensionsDiagram,
  Formula,
  LinearLimitDiagram,
  NumberTiles,
  PerceptronDiagram,
  PlacementPredictor,
  SideBySide,
  StepFunctionGraph,
  Term,
  TermList,
};
