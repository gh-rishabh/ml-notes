/** Fills for loss maps seen from above. Lighter is lower loss: white, then sky, then towards blue. */
export const SURFACE_SHADES = [
  'var(--colour-surface)',
  'color-mix(in srgb, var(--colour-sky) 30%, white)',
  'color-mix(in srgb, var(--colour-sky) 55%, white)',
  'color-mix(in srgb, var(--colour-sky) 80%, white)',
  'var(--colour-sky)',
  'color-mix(in srgb, var(--colour-blue) 30%, var(--colour-sky))',
  'color-mix(in srgb, var(--colour-blue) 55%, var(--colour-sky))',
];
