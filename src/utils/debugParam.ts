/**
 * Parses ?debug=1 from BOTH window.location.search AND hash query string
 * (e.g. ?debug=1 or #/result?debug=1) for GitHub Pages static routing compatibility.
 */
export function isDebugEnabledInUrl(): boolean {
  if (typeof window === 'undefined') return false;

  const searchParams = new URLSearchParams(window.location.search);
  if (searchParams.get('debug') === '1') return true;

  const hash = window.location.hash || '';
  const queryIdx = hash.indexOf('?');
  if (queryIdx !== -1) {
    const hashParams = new URLSearchParams(hash.slice(queryIdx + 1));
    if (hashParams.get('debug') === '1') return true;
  }

  return false;
}
