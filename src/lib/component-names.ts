/** Finds components by name, for cards and counts that are made from the real files. */

/** "/src/components/diagrams/RnnCellDiagram.astro" becomes "RnnCellDiagram". */
export const toComponentName = (path: string) => path.split('/').at(-1)!.replace('.astro', '');

/** Names of the components that a note uses without any settings, such as <RnnCellDiagram />, in order. */
export function findPlainComponents(noteText: string): string[] {
  return [...noteText.matchAll(/<([A-Z]\w*)\s*\/>/g)].map((match) => match[1]!);
}
