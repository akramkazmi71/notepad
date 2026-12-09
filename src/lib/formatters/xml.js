import { FormatError } from './json';

// Validate XML with the browser's DOMParser and surface the error text.
function validate(text) {
  if (typeof DOMParser === 'undefined') return;
  const doc = new DOMParser().parseFromString(text, 'application/xml');
  const err = doc.querySelector('parsererror');
  if (err) {
    const msg = err.textContent.replace(/\s+/g, ' ').trim();
    const m = /line (\d+)/i.exec(msg);
    throw new FormatError(msg, m ? Number(m[1]) : undefined);
  }
}

// Pretty-print XML by tokenizing tags and indenting. Self-contained (no deps).
export function xmlFormat(text, indent = 2) {
  validate(text);
  const pad = typeof indent === 'string' ? indent : ' '.repeat(indent);
  const normalized = text.replace(/>\s+</g, '><').trim();
  const tokens = normalized.replace(/></g, '>\n<').split('\n');
  let depth = 0;
  const out = [];
  for (const token of tokens) {
    if (/^<\/.+>/.test(token)) {
      depth = Math.max(0, depth - 1);
      out.push(pad.repeat(depth) + token);
    } else if (/^<[^!?][^>]*[^/]>.*<\/.+>$/.test(token) || /^<[^>]+\/>$/.test(token) || /^<[!?]/.test(token)) {
      // Self-closing, declaration, or one-line element.
      out.push(pad.repeat(depth) + token);
    } else if (/^<[^/][^>]*>$/.test(token)) {
      out.push(pad.repeat(depth) + token);
      depth++;
    } else {
      out.push(pad.repeat(depth) + token);
    }
  }
  return out.join('\n');
}

export function xmlMinify(text) {
  validate(text);
  return text.replace(/>\s+</g, '><').trim();
}
