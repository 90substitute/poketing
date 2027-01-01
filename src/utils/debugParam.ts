// Accept ?debug=1 on a regular URL or a static hash route.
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

