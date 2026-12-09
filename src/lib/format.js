import { jsonrepair } from 'jsonrepair';

// Parse possibly-broken JSON. Tries a straight repair first, then falls back
// to wrapping concatenated objects in an array (mirrors the original behaviour).
function parseLoose(text) {
  let repaired;
  try {
    repaired = jsonrepair(text);
  } catch {
    repaired = jsonrepair(`[${text}]`);
  }
  return JSON.parse(repaired);
}

export function jsonFormat(text) {
  const obj = parseLoose(text);
  return JSON.stringify(obj, null, 4);
}

export function jsonMinify(text) {
  const obj = parseLoose(text);
  return JSON.stringify(obj);
}

function sortDeep(value) {
  if (Array.isArray(value)) return value.map(sortDeep);
  if (value && typeof value === 'object') {
    return Object.keys(value)
      .sort()
      .reduce((acc, key) => {
        acc[key] = sortDeep(value[key]);
        return acc;
      }, {});
  }
  return value;
}

export function jsonSortKeys(text) {
  const obj = parseLoose(text);
  return JSON.stringify(sortDeep(obj), null, 4);
}

// Generic "Format" for the current language. Returns { text } on success or
// { error } on failure so callers can surface a message without throwing.
export function formatForLanguage(lang, text) {
  try {
    switch (lang) {
      case 'json':
        return { text: jsonFormat(text) };
      default:
        return { error: `No formatter available for ${lang}.` };
    }
  } catch (err) {
    return { error: err?.message || 'Formatting failed.' };
  }
}
