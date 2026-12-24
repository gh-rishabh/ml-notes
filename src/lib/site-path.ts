/** Adds the site's base folder ("/ml-notes") to a path, so links work on GitHub Pages. */
export function sitePath(path = '/'): string {
  const base = import.meta.env.BASE_URL.replace(/\/$/, '');
  return `${base}/${path.replace(/^\//, '')}`;
}
