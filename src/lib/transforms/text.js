import { mapLines } from './lines';

// Natural comparison: "item2" sorts before "item10".
export function naturalCompare(a, b) {
  return a.localeCompare(b, undefined, { numeric: true, sensitivity: 'base' });
}

export function sortLines(text, { direction = 'asc', mode = 'alpha', caseSensitive = false } = {}) {
  if (direction === 'off') return text;
  return mapLines(text, (lines) => {
    const sorted = [...lines].sort((a, b) => {
      let cmp;
      if (mode === 'natural') {
        cmp = naturalCompare(a, b);
      } else if (mode === 'numeric') {
        cmp = (parseFloat(a) || 0) - (parseFloat(b) || 0);
      } else if (mode === 'length') {
        cmp = a.length - b.length;
      } else {
        const x = caseSensitive ? a : a.toLowerCase();
        const y = caseSensitive ? b : b.toLowerCase();
        cmp = x < y ? -1 : x > y ? 1 : 0;
      }
      return cmp;
    });
    return direction === 'desc' ? sorted.reverse() : sorted;
  });
}

export function removeDuplicates(text, { caseSensitive = false, trimCompare = true } = {}) {
  const seen = new Set();
  return mapLines(text, (lines) =>
    lines.filter((line) => {
      let key = trimCompare ? line.trim() : line;
      if (!caseSensitive) key = key.toLowerCase();
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    })
  );
}

export function removeEmptyLines(text) {
  return mapLines(text, (lines) => lines.filter((l) => l.trim() !== ''));
}

export function trimLines(text) {
  return mapLines(text, (lines) => lines.map((l) => l.trim()));
}

export function reverseLines(text) {
  return mapLines(text, (lines) => [...lines].reverse());
}

function titleCase(s) {
  return s.replace(/\w\S*/g, (w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase());
}

function toWords(s) {
  return s
    .replace(/([a-z])([A-Z])/g, '$1 $2')
    .replace(/[_-]+/g, ' ')
    .trim()
    .split(/\s+/)
    .filter(Boolean);
}

export function changeCase(text, mode) {
  switch (mode) {
    case 'upper':
      return text.toUpperCase();
    case 'lower':
      return text.toLowerCase();
    case 'title':
      return titleCase(text);
    case 'camel':
      return mapLines(text, (lines) =>
        lines.map((l) => {
          const w = toWords(l);
          return w.map((x, i) => (i === 0 ? x.toLowerCase() : titleCase(x))).join('');
        })
      );
    case 'snake':
      return mapLines(text, (lines) => lines.map((l) => toWords(l).map((x) => x.toLowerCase()).join('_')));
    case 'kebab':
      return mapLines(text, (lines) => lines.map((l) => toWords(l).map((x) => x.toLowerCase()).join('-')));
    default:
      return text;
  }
}

export function shuffleLines(text) {
  return mapLines(text, (lines) => {
    const a = [...lines];
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  });
}

export function countLines(text) {
  return text === '' ? 0 : text.replace(/\r?\n$/, '').split(/\r?\n/).length;
}
