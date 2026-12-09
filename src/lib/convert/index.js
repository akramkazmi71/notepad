import { parse as parseYaml, stringify as stringifyYaml } from 'yaml';
import { XMLParser, XMLBuilder } from 'fast-xml-parser';
import { parseStrict, FormatError, offsetToLineCol } from '../formatters/json';
import { parseDelimited } from '../transforms/list';

// ---- JSON <-> YAML ----
export function jsonToYaml(text) {
  return stringifyYaml(JSON.parse(jsonCanonical(text)));
}

export function yamlToJson(text, indent = 2) {
  try {
    return JSON.stringify(parseYaml(text), null, indent);
  } catch (err) {
    throw new FormatError((err?.message || 'Invalid YAML').split('\n')[0], err?.linePos?.[0]?.line);
  }
}

// Parse JSON strictly (good errors) but return canonical JS values.
function jsonCanonical(text) {
  // Use native JSON for value fidelity here; parseStrict only for error location.
  try {
    return JSON.stringify(JSON.parse(text));
  } catch (err) {
    const m = /position (\d+)/i.exec(err.message);
    if (m) {
      const { line, column } = offsetToLineCol(text, Number(m[1]));
      throw new FormatError(err.message, line, column);
    }
    // fall back to lossless locator
    parseStrict(text);
    throw err;
  }
}

// ---- flatten / unflatten (dot keys) ----
export function flatten(obj, prefix = '', out = {}) {
  if (obj && typeof obj === 'object' && !Array.isArray(obj)) {
    for (const [k, v] of Object.entries(obj)) flatten(v, prefix ? `${prefix}.${k}` : k, out);
  } else if (Array.isArray(obj)) {
    obj.forEach((v, i) => flatten(v, `${prefix}.${i}`, out));
  } else {
    out[prefix] = obj;
  }
  return out;
}

export function unflatten(flat) {
  const root = {};
  for (const [key, value] of Object.entries(flat)) {
    const parts = key.split('.');
    let node = root;
    parts.forEach((part, i) => {
      if (i === parts.length - 1) {
        node[part] = value;
      } else {
        if (node[part] == null) node[part] = /^\d+$/.test(parts[i + 1]) ? [] : {};
        node = node[part];
      }
    });
  }
  return root;
}

// ---- JSON <-> CSV ----
function csvEscape(value, delimiter) {
  const s = value == null ? '' : String(value);
  if (s.includes(delimiter) || s.includes('"') || /[\n\r]/.test(s)) {
    return `"${s.replace(/"/g, '""')}"`;
  }
  return s;
}

export function jsonToCsv(text, { delimiter = ',', header = true } = {}) {
  const value = JSON.parse(jsonCanonical(text));
  const rows = Array.isArray(value) ? value : [value];
  const flatRows = rows.map((r) => flatten(r));
  const keys = [];
  flatRows.forEach((r) => Object.keys(r).forEach((k) => !keys.includes(k) && keys.push(k)));
  const lines = [];
  if (header) lines.push(keys.map((k) => csvEscape(k, delimiter)).join(delimiter));
  for (const row of flatRows) {
    lines.push(keys.map((k) => csvEscape(row[k], delimiter)).join(delimiter));
  }
  return lines.join('\n');
}

function coerce(value) {
  if (value === '') return '';
  if (value === 'true') return true;
  if (value === 'false') return false;
  if (value === 'null') return null;
  if (/^-?\d+(\.\d+)?$/.test(value)) return Number(value);
  return value;
}

export function csvToJson(text, { delimiter = ',', header = true } = {}, indent = 2) {
  const lines = text.replace(/\r\n/g, '\n').split('\n').filter((l) => l.length > 0);
  if (!lines.length) return '[]';
  const keys = header ? parseDelimited(lines[0], delimiter, '"') : parseDelimited(lines[0], delimiter, '"').map((_, i) => String(i));
  const dataLines = header ? lines.slice(1) : lines;
  const objects = dataLines.map((line) => {
    const cells = parseDelimited(line, delimiter, '"');
    const flat = {};
    keys.forEach((k, i) => {
      flat[k] = coerce(cells[i] ?? '');
    });
    return unflatten(flat);
  });
  return JSON.stringify(objects, null, indent);
}

// ---- JSON <-> XML ----
const xmlOptions = { ignoreAttributes: false, attributeNamePrefix: '@_', format: true, indentBy: '  ' };

export function jsonToXml(text) {
  const value = JSON.parse(jsonCanonical(text));
  const builder = new XMLBuilder(xmlOptions);
  const wrapped = Array.isArray(value) || typeof value !== 'object' ? { root: value } : value;
  return builder.build(wrapped);
}

export function xmlToJson(text, indent = 2) {
  const parser = new XMLParser(xmlOptions);
  try {
    return JSON.stringify(parser.parse(text), null, indent);
  } catch (err) {
    throw new FormatError((err?.message || 'Invalid XML').split('\n')[0]);
  }
}

// ---- CSV <-> Markdown table ----
export function csvToMarkdown(text, { delimiter = ',' } = {}) {
  const lines = text.replace(/\r\n/g, '\n').split('\n').filter((l) => l.length > 0);
  if (!lines.length) return '';
  const rows = lines.map((l) => parseDelimited(l, delimiter, '"'));
  const cols = Math.max(...rows.map((r) => r.length));
  const pad = (r) => Array.from({ length: cols }, (_, i) => (r[i] ?? '').replace(/\|/g, '\\|'));
  const out = [];
  out.push(`| ${pad(rows[0]).join(' | ')} |`);
  out.push(`| ${Array.from({ length: cols }, () => '---').join(' | ')} |`);
  for (let i = 1; i < rows.length; i++) out.push(`| ${pad(rows[i]).join(' | ')} |`);
  return out.join('\n');
}

export function markdownToCsv(text, { delimiter = ',' } = {}) {
  const lines = text
    .replace(/\r\n/g, '\n')
    .split('\n')
    .filter((l) => l.trim().startsWith('|'));
  const rows = lines
    .map((l) => l.trim().replace(/^\|/, '').replace(/\|$/, '').split('|').map((c) => c.trim()))
    .filter((cells) => !cells.every((c) => /^:?-{2,}:?$/.test(c) || c === ''));
  return rows
    .map((cells) => cells.map((c) => (c.includes(delimiter) ? `"${c.replace(/"/g, '""')}"` : c)).join(delimiter))
    .join('\n');
}

// ---- From/To routing via JSON as the pivot format ----
export const FORMATS = [
  { value: 'json', label: 'JSON' },
  { value: 'yaml', label: 'YAML' },
  { value: 'csv', label: 'CSV' },
  { value: 'xml', label: 'XML' },
  { value: 'md', label: 'Markdown table' },
];

export function detectFormat(text) {
  const t = text.trim();
  if (!t) return 'json';
  if (t.startsWith('{') || t.startsWith('[')) {
    try {
      JSON.parse(t);
      return 'json';
    } catch {
      /* not json */
    }
  }
  if (t.startsWith('<')) return 'xml';
  if (/^\s*\|.*\|/m.test(t) && /\|?\s*:?-{2,}:?\s*\|/.test(t)) return 'md';
  if (/^[\w".'-]+\s*:\s/m.test(t) && !/,/.test(t.split('\n')[0])) return 'yaml';
  if (/,/.test(t)) return 'csv';
  return 'yaml';
}

function toJson(fmt, text, opts) {
  switch (fmt) {
    case 'json':
      return JSON.stringify(JSON.parse(jsonCanonical(text)));
    case 'yaml':
      return yamlToJson(text, 0);
    case 'csv':
      return csvToJson(text, opts, 0);
    case 'xml':
      return xmlToJson(text, 0);
    case 'md':
      return csvToJson(markdownToCsv(text, opts), opts, 0);
    default:
      throw new FormatError(`Unknown source format: ${fmt}`);
  }
}

function fromJson(fmt, jsonText, opts) {
  switch (fmt) {
    case 'json':
      return JSON.stringify(JSON.parse(jsonText), null, 2);
    case 'yaml':
      return jsonToYaml(jsonText);
    case 'csv':
      return jsonToCsv(jsonText, opts);
    case 'xml':
      return jsonToXml(jsonText);
    case 'md':
      return csvToMarkdown(jsonToCsv(jsonText, opts), opts);
    default:
      throw new FormatError(`Unknown target format: ${fmt}`);
  }
}

// Convert between any two formats, pivoting through JSON. `from` may be 'auto'.
export function convertBetween(from, to, text, opts = {}) {
  if (!text.trim()) return '';
  const src = from === 'auto' ? detectFormat(text) : from;
  if (src === to) {
    return to === 'json' ? fromJson('json', toJson('json', text, opts), opts) : text;
  }
  return fromJson(to, toJson(src, text, opts), opts);
}

export const CONVERSIONS = [
  { id: 'json2yaml', label: 'JSON → YAML', run: (t) => jsonToYaml(t) },
  { id: 'yaml2json', label: 'YAML → JSON', run: (t) => yamlToJson(t) },
  { id: 'json2csv', label: 'JSON → CSV', run: (t, o) => jsonToCsv(t, o) },
  { id: 'csv2json', label: 'CSV → JSON', run: (t, o) => csvToJson(t, o) },
  { id: 'json2xml', label: 'JSON → XML', run: (t) => jsonToXml(t) },
  { id: 'xml2json', label: 'XML → JSON', run: (t) => xmlToJson(t) },
  { id: 'csv2md', label: 'CSV → Markdown', run: (t, o) => csvToMarkdown(t, o) },
  { id: 'md2csv', label: 'Markdown → CSV', run: (t, o) => markdownToCsv(t, o) },
];
