/**
 * Punctuation-insensitive matching for local lists.
 *
 * Exercise names are full of hyphens and apostrophes — "T-Bar Row",
 * "Close-Grip Lat Pulldown", "Captain's Chair Knee Raise" — and nobody types
 * them. A plain `includes` made "t bar" miss "T-Bar Row", so every separator is
 * flattened before comparing.
 */
export function normalizeForSearch(value: string): string {
  return value
    .toLowerCase()
    // Curly and straight apostrophes vanish so "captains" matches "captain's".
    .replace(/['’]/g, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

/** Same as above but with separators removed entirely, so "tbar" matches "T-Bar". */
function compact(value: string): string {
  return normalizeForSearch(value).replace(/ /g, '');
}

/**
 * True when every word in the query appears in the target, in any order.
 * "row t bar" finds "T-Bar Row" just as well as "t-bar".
 */
export function matchesSearch(haystack: string, query: string): boolean {
  const q = normalizeForSearch(query);
  if (!q) return true;

  const target = normalizeForSearch(haystack);
  const tokens = q.split(' ').filter(Boolean);
  if (tokens.every((token) => target.includes(token))) return true;

  // Fallback for run-together typing: "tbar", "legpress", "latpulldown".
  return compact(haystack).includes(compact(query));
}
