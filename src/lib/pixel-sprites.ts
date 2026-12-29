/**
 * Pixel art as text. Each letter is one square, and "." is empty.
 * The colour for each letter is in SPRITE_COLOURS.
 */
export const SPRITE_COLOURS: Record<string, string> = {
  k: '#15171A', // ink
  w: '#FFFFFF', // white
  m: '#9BE7C4', // mint
  p: '#FF86B7', // pink
  q: '#D93A7C', // deep pink
  s: '#C6CBD6', // grey
};

export const PIXEL_SPRITES = {
  robot: [
    '......p.......',
    '......k.......',
    '..kkkkkkkkkk..',
    '..kwwwwwwwwk..',
    '..kwkkkkkkwk..',
    'kkkwkmkkmkwkkk',
    'k.kwkmkkmkwk.k',
    'k.kwkkkkkkwk.k',
    '..kwwwwwwwwk..',
    '..kkkkkkkkkk..',
    '...ksssssskk..',
    '..qqqqqkqqqqq.',
    '..qwwwwkwwwwq.',
    '..qwkkwkwkkwq.',
    '..qwwwwkwwwwq.',
    '..qqqqqkqqqqq.',
  ],
} satisfies Record<string, string[]>;

export type SpriteName = keyof typeof PIXEL_SPRITES;

/** Turns a sprite into one SVG path per colour. Squares side by side are joined. */
export function spriteToPaths(name: SpriteName) {
  const rows: string[] = PIXEL_SPRITES[name];
  const pathByColour = new Map<string, string>();
  rows.forEach((row, y) => {
    for (const run of row.matchAll(/([a-z])\1*/g)) {
      const colour = SPRITE_COLOURS[run[1]!]!;
      const width = run[0].length;
      const square = `M${run.index} ${y}h${width}v1h-${width}z`;
      pathByColour.set(colour, (pathByColour.get(colour) ?? '') + square);
    }
  });
  return {
    width: rows[0]!.length,
    height: rows.length,
    paths: [...pathByColour].map(([colour, d]) => ({ colour, d })),
  };
}
