import { parse, stringify, isLosslessNumber } from 'lossless-json';
import { jsonrepair } from 'jsonrepair';

// A format error with a 1-based line/column location.
export class FormatError extends Error {
  constructor(message, line, column) {
    super(message);
    this.name = 'FormatError';
    this.line = line;
    this.column = column;
  }
}

// Convert a 0-based character offset into 1-based line/column.
export function offsetToLineCol(text, offset) {
  const upto = text.slice(0, Math.max(0, offset));
  const lines = upto.split('\n');
  return { line: lines.length, column: lines[lines.length - 1].length + 1 };
}

// Pull a location out of a thrown JSON error (lossless-json or native).
function locate(text, err) {
  const msg = err?.message ?? 'Invalid JSON';
  let m = /position (\d+)/i.exec(msg);
  if (m) {
    const { line, column } = offsetToLineCol(text, Number(m[1]));
    return new FormatError(msg, line, column);
  }
  m = /line (\d+) column (\d+)/i.exec(msg);
  if (m) return new FormatError(msg, Number(m[1]), Number(m[2]));
  return new FormatError(msg);
}

// Strict lossless parse. Numbers are preserved exactly (as LosslessNumber).
export function parseStrict(text) {
  try {
    return parse(text);
  } catch (err) {
    throw locate(text, err);
  }
}

export function jsonFormat(text, indent = 2) {
  return stringify(parseStrict(text), null, indent);
}

export function jsonMinify(text) {
  return stringify(parseStrict(text));
}

// Recursively sort object keys, preserving LosslessNumber values exactly.
function sortDeep(value) {
  if (isLosslessNumber(value)) return value;
  if (Array.isArray(value)) return value.map(sortDeep);
  if (value && typeof value === 'object') {
    return Object.keys(value)
      .sort()
      .reduce((acc, k) => {
        acc[k] = sortDeep(value[k]);
        return acc;
      }, {});
  }
  return value;
}

export function jsonSortKeys(text, indent = 2) {
  return stringify(sortDeep(parseStrict(text)), null, indent);
}

// "{\"a\":1}" (an escaped JSON string) -> formatted JSON.
export function jsonUnescape(text, indent = 2) {
  const trimmed = text.trim();
  let inner;
  if ((trimmed.startsWith('"') && trimmed.endsWith('"')) || (trimmed.startsWith("'") && trimmed.endsWith("'"))) {
    inner = JSON.parse(trimmed.startsWith("'") ? `"${trimmed.slice(1, -1).replace(/"/g, '\\"')}"` : trimmed);
  } else {
    inner = trimmed.replace(/\\"/g, '"').replace(/\\\\/g, '\\').replace(/\\n/g, '\n');
  }
  return jsonFormat(inner, indent);
}

// Formatted JSON -> a single escaped JSON string literal.
export function jsonStringify(text) {
  return JSON.stringify(text);
}

// Explicitly repair invalid JSON and report what was likely fixed.
export function jsonRepair(text, indent = 2) {
  const repaired = jsonrepair(text);
  const fixes = [];
  if (/,\s*[}\]]/.test(text)) fixes.push('Removed trailing commas');
  if (/'[^']*'\s*:/.test(text) || /:\s*'[^']*'/.test(text)) fixes.push('Converted single quotes to double quotes');
  if (/[{,]\s*[A-Za-z_$][\w$]*\s*:/.test(text)) fixes.push('Quoted unquoted keys');
  if (/\}\s*\{/.test(text) || /\]\s*\[/.test(text)) fixes.push('Wrapped concatenated values in an array');
  if (!fixes.length) fixes.push('Normalized formatting');
  return { text: jsonFormat(repaired, indent), fixes };
}
