import { useState, useEffect, useCallback } from 'react';

// Parse the current location hash into an app route key.
// '' / '#' / '#/'  -> 'editor'; '#/diff' -> 'diff'; etc.
function parseHash() {
  const raw = window.location.hash.replace(/^#\/?/, '').trim();
  return raw === '' ? 'editor' : raw.toLowerCase();
}

// Hash-based router that works on static hosting and plays nicely with
// back/forward and bookmarks.
export function useHashRoute() {
  const [route, setRoute] = useState(parseHash);

  useEffect(() => {
    const onChange = () => setRoute(parseHash());
    window.addEventListener('hashchange', onChange);
    return () => window.removeEventListener('hashchange', onChange);
  }, []);

  // navigate(id) pushes a history entry; navigate(id, { replace: true }) swaps
  // the current one — used for alias redirects so Back isn't trapped on the
  // old URL (which would just redirect forward again).
  const navigate = useCallback((id, { replace = false } = {}) => {
    const frag = id === 'editor' ? '/' : `/${id}`;
    if (replace) {
      window.location.replace(`#${frag}`);
    } else {
      window.location.hash = frag;
    }
  }, []);

  return { route, navigate };
}
