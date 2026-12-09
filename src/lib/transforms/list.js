import { sortLines, removeDuplicates, trimLines, removeEmptyLines } from './text';
import { splitLines } from './lines';

// Named delimiters -> their literal string.
export const DELIMITERS = {
  comma: ',',
  semicolon: ';',
  pipe: '|',
  tab: '\t',
  space: ' ',
  newline: '\n',
};

export function delimiterChar(name, custom) {
  if (name === 'custom') return custom ?? '';
  return DELIMITERS[name] ?? ',';
}

function quoteCharFor(quote, customQuote) {
  switch (quote) {
    case 'single':
      return "'";
    case 'double':
      return '"';
    case 'custom':
      return customQuote || '';
    default:
      return '';
  }
}

// Wrap a single item in quotes, escaping any quote already inside it.
function wrapItem(item, quote, customQuote, escapeMode) {
  if (quote === 'none') return item;
  if (quote === 'double' && escapeMode === 'json') return JSON.stringify(item);
  const q = quoteCharFor(quote, customQuote);
  if (!q) return item;
  const escaped = item.split(q).join(q + q); // double the quote (SQL/CSV style)
  return q + escaped + q;
}

function applyCleanup(lines, { trim, skipEmpty, dedupe, sort }) {
  let text = lines.join('\n');
  if (trim) text = trimLines(text);
  if (skipEmpty) text = removeEmptyLines(text);
  if (dedupe) text = removeDuplicates(text, { trimCompare: true });
  if (sort && sort !== 'off') text = sortLines(text, { direction: sort, mode: 'natural' });
  return text === '' ? [] : text.split('\n');
}

// Column (one item per line) -> a single delimited list.
export function columnToList(text, opts) {
  const {
    delimiter = ',',
    spaceAfter = false,
    quote = 'none',
    customQuote = '',
    escapeMode = 'double',
    prefix = '',
    suffix = '',
    groupSize = 0,
    trim = true,
    skipEmpty = true,
    dedupe = false,
    sort = 'off',
  } = opts;

  let items = splitLines(text).lines;
  items = applyCleanup(items, { trim, skipEmpty, dedupe, sort });
  const wrapped = items.map((i) => wrapItem(i, quote, customQuote, escapeMode));

  const sep = delimiter + (spaceAfter && delimiter !== '\n' ? ' ' : '');

  if (groupSize > 0) {
    const groups = [];
    for (let i = 0; i < wrapped.length; i += groupSize) {
      groups.push(prefix + wrapped.slice(i, i + groupSize).join(sep) + suffix);
    }
    return groups.join('\n');
  }
  return prefix + wrapped.join(sep) + suffix;
}

// Parse a delimited string into items, honouring quoted items that contain the
// delimiter. Supports a doubled-quote escape inside quoted items.
export function parseDelimited(text, delimiter, quoteChar) {
  if (!quoteChar) {
    return text.split(delimiter);
  }
  const items = [];
  let cur = '';
  let inQuotes = false;
  let i = 0;
  while (i < text.length) {
    const ch = text[i];
    if (inQuotes) {
      if (ch === quoteChar) {
        if (text[i + 1] === quoteChar) {
          cur += quoteChar;
          i += 2;
          continue;
        }
        inQuotes = false;
        i++;
        continue;
      }
      cur += ch;
      i++;
    } else if (ch === quoteChar) {
      inQuotes = true;
      i++;
    } else if (text.startsWith(delimiter, i)) {
      items.push(cur);
      cur = '';
      i += delimiter.length;
    } else {
      cur += ch;
      i++;
    }
  }
  items.push(cur);
  return items;
}

// A delimited list -> one item per line.
export function listToColumn(text, opts) {
  const {
    delimiter = ',',
    quote = 'none',
    customQuote = '',
    prefix = '',
    suffix = '',
    trim = true,
    skipEmpty = true,
    dedupe = false,
    sort = 'off',
  } = opts;

  let body = text;
  if (prefix && body.startsWith(prefix)) body = body.slice(prefix.length);
  if (suffix && body.endsWith(suffix)) body = body.slice(0, -suffix.length);

  const quoteChar = quoteCharFor(quote, customQuote);
  // A newline delimiter means the input is already column-ish; still parse so
  // cleanup applies.
  const parsed = parseDelimited(body, delimiter === '\n' ? '\n' : delimiter, quoteChar);
  const cleaned = applyCleanup(parsed, { trim, skipEmpty, dedupe, sort });
  return cleaned.join('\n');
}

export function convertList(text, opts) {
  return opts.direction === 'toColumn' ? listToColumn(text, opts) : columnToList(text, opts);
}

// Option presets.
export const LIST_PRESETS = {
  sqlIn: {
    label: 'SQL IN list',
    options: {
      delimiter: 'comma',
      spaceAfter: true,
      quote: 'single',
      escapeMode: 'double',
      prefix: '(',
      suffix: ')',
      trim: true,
      skipEmpty: true,
    },
  },
  csvRow: {
    label: 'CSV row',
    options: { delimiter: 'comma', spaceAfter: false, quote: 'double', escapeMode: 'double', prefix: '', suffix: '' },
  },
  jsonArray: {
    label: 'JSON array',
    options: { delimiter: 'comma', spaceAfter: true, quote: 'double', escapeMode: 'json', prefix: '[', suffix: ']' },
  },
  commaList: {
    label: 'Plain comma list',
    options: { delimiter: 'comma', spaceAfter: true, quote: 'none', prefix: '', suffix: '' },
  },
};
