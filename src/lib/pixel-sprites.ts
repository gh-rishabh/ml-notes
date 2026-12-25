/**
 * Pixel art as text. Each letter is one square, and "." is empty.
 * The colour for each letter is in SPRITE_COLOURS.
 */
export const SPRITE_COLOURS: Record<string, string> = {
  k: '#15171A', // ink
  w: '#FFFFFF', // white
  g: '#12B47A', // green
  m: '#9BE7C4', // mint
  d: '#04754C', // dark green
  p: '#FF86B7', // pink
  q: '#D93A7C', // deep pink
  b: '#8A5A3C', // brown
  s: '#C6CBD6', // grey
  y: '#FFC93C', // yellow
  u: '#3D74FF', // blue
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
  tree: [
    '......mmmm......',
    '....mmggggmm....',
    '...mgggpgggggd..',
    '..mggggggggggd..',
    '.mggpggggggpggd.',
    '.mgggggggggggdd.',
    'mggggggpggggggdd',
    'mgpggggggggggddd',
    '.ggggggggpgggdd.',
    '.dggpgggggggddd.',
    '..ddggbggbgddd..',
    '....ddbbbbdd....',
    '.......bb.......',
    '.......bb.......',
    '.......bb.......',
    '......bbbb......',
  ],
  sprout: [
    '..........',
    '.mm....gg.',
    'mggm..gggd',
    'mgggmgggdd',
    '.gggdggdd.',
    '..ddgdd...',
    '....g.....',
    '....g.....',
    '..bbbbbb..',
    '...bbbb...',
  ],
  scatterPlot: [
    'k...........',
    'k.........p.',
    'k........p..',
    'k...u...p...',
    'k......p..u.',
    'k.u...p.....',
    'k....p...u..',
    'k...p..u....',
    'k..p........',
    'k.p....u....',
    'k...........',
    'kkkkkkkkkkkk',
  ],
  neuralNetwork: [
    'uu..........',
    'uu..........',
    '..kk........',
    '....kk..pp..',
    'uukkkkkkpp..',
    'uu..kk..ppkk',
    '..kk....pp..',
    'uu..........',
    'uu..........',
  ],
  spark: [
    '.....y.....',
    '.....y.....',
    '....yyy....',
    '.yyyywyyyy.',
    '....yyy....',
    '.....y.....',
    '.....y.....',
    '..q.....q..',
    '.qqq...qqq.',
    '..q.....q..',
  ],
  connectedBlocks: [
    'gggg....pppp',
    'gmmgkkkkpwwp',
    'gmmg....pwwp',
    'gggg....pppp',
    '..k......k..',
    '..k......k..',
    '..k......k..',
    'yyyy....uuuu',
    'ywwykkkkuwwu',
    'ywwy....uwwu',
    'yyyy....uuuu',
  ],
  crab: [
    'pp..........pp',
    'p.pp......pp.p',
    'ppp........ppp',
    '.pp.k....k.pp.',
    '..p.p....p.p..',
    '..pppppppppp..',
    '...pppppppp...',
    '.pppppppppppp.',
    'p.pppkppkppp.p',
    '..ppppkkpppp..',
    '.p.pppppppp.p.',
    'p..p.p..p.p..p',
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
