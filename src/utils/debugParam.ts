/**
 * Parses a boolean query flag (e.g. debug=1 or mockups=1) from BOTH
 * window.location.search AND hash query string (e.g. ?mockups=1 or #/?mockups=1)
 * for GitHub Pages static routing compatibility.
 */
function hasQueryFlag(paramName: string, expectedValue = '1'): boolean {
  if (typeof window === 'undefined') return false;

  const searchParams = new URLSearchParams(window.location.search);
  if (searchParams.get(paramName) === expectedValue) return true;

  const hash = window.location.hash || '';
  const queryIdx = hash.indexOf('?');
  if (queryIdx !== -1) {
    const hashParams = new URLSearchParams(hash.slice(queryIdx + 1));
    if (hashParams.get(paramName) === expectedValue) return true;
  }

  return false;
}

export function isDebugEnabledInUrl(): boolean {
  return hasQueryFlag('debug', '1');
}

export function isMockupsEnabledInUrl(): boolean {
  return hasQueryFlag('mockups', '1');
}
