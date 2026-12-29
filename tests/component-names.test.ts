import { describe, expect, it } from 'vitest';
import { findPlainComponents, toComponentName } from '../src/lib/component-names';

describe('component names', () => {
  it('reads the name from a file path', () => {
    expect(toComponentName('/src/components/diagrams/RnnCellDiagram.astro')).toBe('RnnCellDiagram');
  });

  it('finds components without settings, in order', () => {
    const note = 'Text.\n<RnnCellDiagram />\n<Callout title="Tip">x</Callout>\n<AucPairsDiagram/>';
    expect(findPlainComponents(note)).toEqual(['RnnCellDiagram', 'AucPairsDiagram']);
  });

  it('skips a picture that needs settings', () => {
    expect(findPlainComponents('<NumberTiles tiles={[1]} />')).toEqual([]);
  });
});
