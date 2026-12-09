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

  const navigate = useCallback((id) => {
    window.location.hash = id === 'editor' ? '/' : `/${id}`;
  }, []);

  return { route, navigate };
}
