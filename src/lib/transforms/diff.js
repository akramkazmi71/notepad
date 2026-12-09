import { createTwoFilesPatch, diffLines } from 'diff';

// Normalize text for comparison according to the ignore-* options. Used so the
// diff ignores whitespace / case / line-ending differences.
export function normalizeForDiff(text, { ignoreWhitespace, ignoreCase, ignoreEol } = {}) {
  let t = text;
  if (ignoreEol) t = t.replace(/\r\n/g, '\n');
  if (ignoreCase) t = t.toLowerCase();
  if (ignoreWhitespace) {
    t = t
      .split('\n')
      .map((l) => l.replace(/\s+/g, ' ').trim())
      .join('\n');
  }
  return t;
}

// A unified (patch-format) diff of two texts.
export function unifiedDiff(a, b, { context = 3, aName = 'Original', bName = 'Changed' } = {}) {
  return createTwoFilesPatch(aName, bName, a, b, '', '', { context });
}

// Count added / removed lines between two texts.
export function diffSummary(a, b) {
  const parts = diffLines(a, b);
  let added = 0;
  let removed = 0;
  let changedHunks = 0;
  for (let i = 0; i < parts.length; i++) {
    const p = parts[i];
    if (p.added) {
      added += p.count ?? 0;
      if (i > 0 && parts[i - 1].removed) changedHunks++;
    } else if (p.removed) {
      removed += p.count ?? 0;
    }
  }
  return { added, removed, changedHunks };
}

export function sizeInfo(a, b) {
  const bytes = a.length + b.length;
  const lines = a.split('\n').length + b.split('\n').length;
  return { bytes, lines, large: bytes > 5_000_000 || lines > 50_000 };
}
