import LZString from 'lz-string';

const PREFIX = '#s=';

// Encode a note's title + content into a compact URL hash fragment.
export function encodeShare({ title, content }) {
  const payload = JSON.stringify({ t: title ?? '', c: content ?? '' });
  return PREFIX + LZString.compressToEncodedURIComponent(payload);
}

// Decode a hash fragment produced by encodeShare. Returns null if the hash
// isn't a share link or can't be decoded.
export function decodeShare(hash) {
  if (!hash || !hash.startsWith(PREFIX)) return null;
  try {
    const raw = LZString.decompressFromEncodedURIComponent(hash.slice(PREFIX.length));
    if (!raw) return null;
    const { t, c } = JSON.parse(raw);
    return { title: t || 'Shared note', content: c || '' };
  } catch {
    return null;
  }
}

// Build a full shareable URL for the current page.
export function buildShareUrl({ title, content }) {
  const { origin, pathname } = window.location;
  return origin + pathname + encodeShare({ title, content });
}
