import md5 from 'js-md5';

// ---- Base64 (UTF-8 safe, optional URL-safe) ----
export function base64Encode(text, urlSafe = false) {
  const bytes = new TextEncoder().encode(text);
  let bin = '';
  bytes.forEach((b) => {
    bin += String.fromCharCode(b);
  });
  let b64 = btoa(bin);
  if (urlSafe) b64 = b64.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  return b64;
}

export function base64Decode(text, urlSafe = false) {
  let s = text.trim();
  if (urlSafe) s = s.replace(/-/g, '+').replace(/_/g, '/');
  while (s.length % 4) s += '=';
  const bin = atob(s);
  const bytes = Uint8Array.from(bin, (c) => c.charCodeAt(0));
  return new TextDecoder().decode(bytes);
}

// ---- URL ----
export function urlEncode(text, full = false) {
  return full ? encodeURI(text) : encodeURIComponent(text);
}
export function urlDecode(text, full = false) {
  return full ? decodeURI(text) : decodeURIComponent(text);
}

// ---- HTML entities ----
const HTML_ESCAPE = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
export function htmlEncode(text) {
  return text.replace(/[&<>"']/g, (c) => HTML_ESCAPE[c]);
}
export function htmlDecode(text) {
  const named = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", '#39': "'", nbsp: ' ' };
  return text.replace(/&(#x?[0-9a-f]+|[a-z0-9]+);/gi, (m, code) => {
    if (code[0] === '#') {
      const num = code[1] === 'x' || code[1] === 'X' ? parseInt(code.slice(2), 16) : parseInt(code.slice(1), 10);
      return Number.isNaN(num) ? m : String.fromCodePoint(num);
    }
    return named[code.toLowerCase()] ?? m;
  });
}

// ---- JWT (decode only; signature NOT verified) ----
export function decodeJwt(token) {
  const parts = token.trim().split('.');
  if (parts.length < 2) throw new Error('Not a JWT (expected header.payload.signature)');
  const decodePart = (p) => JSON.parse(base64Decode(p, true));
  const header = decodePart(parts[0]);
  const payload = decodePart(parts[1]);
  const nowSec = Math.floor(Date.now() / 1000);
  const times = {};
  for (const claim of ['exp', 'iat', 'nbf']) {
    if (typeof payload[claim] === 'number') {
      times[claim] = { value: payload[claim], iso: new Date(payload[claim] * 1000).toISOString() };
    }
  }
  const expired = typeof payload.exp === 'number' ? nowSec >= payload.exp : null;
  return { header, payload, times, expired };
}

// ---- Unix timestamp <-> date ----
export function parseTimestamp(input) {
  const n = Number(String(input).trim());
  if (!Number.isFinite(n)) throw new Error('Not a number');
  const ms = Math.abs(n) >= 1e12 ? n : n * 1000;
  const unit = Math.abs(n) >= 1e12 ? 'milliseconds' : 'seconds';
  const date = new Date(ms);
  if (Number.isNaN(date.getTime())) throw new Error('Invalid timestamp');
  return {
    unit,
    seconds: Math.floor(ms / 1000),
    milliseconds: ms,
    local: date.toString(),
    utc: date.toUTCString(),
    iso: date.toISOString(),
  };
}

export function nowTimestamp() {
  return Math.floor(Date.now() / 1000);
}

// ---- Hashes ----
async function sha(algo, text) {
  const data = new TextEncoder().encode(text);
  const buf = await crypto.subtle.digest(algo, data);
  return Array.from(new Uint8Array(buf))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

export async function hashAll(text) {
  // MD5 (js-md5) is synchronous and always available; each SHA is computed
  // independently so one failure never hides the others.
  const out = {};
  try {
    out.md5 = md5(text);
  } catch {
    out.md5 = 'unavailable';
  }
  for (const [key, algo] of [['sha1', 'SHA-1'], ['sha256', 'SHA-256'], ['sha512', 'SHA-512']]) {
    try {
      out[key] = await sha(algo, text);
    } catch {
      out[key] = 'unavailable (needs a secure context)';
    }
  }
  return out;
}

// ---- UUID v4 ----
export function uuidV4(count = 1) {
  const gen = () =>
    typeof crypto !== 'undefined' && crypto.randomUUID
      ? crypto.randomUUID()
      : 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
          const r = (Math.random() * 16) | 0;
          const v = c === 'x' ? r : (r & 0x3) | 0x8;
          return v.toString(16);
        });
  return Array.from({ length: Math.max(1, count) }, gen).join('\n');
}
