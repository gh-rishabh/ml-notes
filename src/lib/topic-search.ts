/** Search on the "All topics" page. */

/** The words of a topic that can be searched, ready to compare. */
export const toSearchText = (texts: string[]) => texts.join(' ').toLowerCase();

/** True when every typed word is somewhere in the text. An empty search matches everything. */
export function matchesSearch(searchText: string, query: string): boolean {
  return query
    .toLowerCase()
    .split(/\s+/)
    .every((word) => searchText.includes(word));
}

export function describeResult(query: string, count: number): string {
  if (!query.trim()) return '';
  if (count === 0) return 'Nothing found. Try a shorter word.';
  return `${count} ${count === 1 ? 'topic' : 'topics'} found`;
}
