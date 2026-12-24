/** Adds the base folder from astro.config.mjs to a path. It is "/" on our own domain. */
export function sitePath(path = '/'): string {
  const base = import.meta.env.BASE_URL.replace(/\/$/, '');
  return `${base}/${path.replace(/^\//, '')}`;
}
