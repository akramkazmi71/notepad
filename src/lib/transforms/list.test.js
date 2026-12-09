import { describe, test, expect } from 'vitest';
import { columnToList, listToColumn, parseDelimited, convertList } from './list';

const base = {
  delimiter: ',',
  spaceAfter: true,
  quote: 'none',
  escapeMode: 'double',
  prefix: '',
  suffix: '',
  trim: true,
  skipEmpty: true,
  dedupe: false,
  sort: 'off',
};

describe('columnToList', () => {
  test('plain comma list', () => {
    expect(columnToList('a\nb\nc', base)).toBe('a, b, c');
  });

  test('SQL IN list with single quotes and parens', () => {
    const out = columnToList('1\n2\n3', {
      ...base,
      quote: 'single',
      prefix: '(',
      suffix: ')',
    });
    expect(out).toBe("('1', '2', '3')");
  });

  test('escapes quotes inside items by doubling', () => {
    expect(columnToList("O'Brien", { ...base, quote: 'single' })).toBe("'O''Brien'");
  });

  test('JSON array preset produces valid JSON', () => {
    const out = columnToList('a\nb"c', {
      ...base,
      quote: 'double',
      escapeMode: 'json',
      prefix: '[',
      suffix: ']',
    });
    expect(JSON.parse(out)).toEqual(['a', 'b"c']);
  });

  test('groups every N items onto new lines', () => {
    const out = columnToList('1\n2\n3\n4\n5', { ...base, groupSize: 2, prefix: '(', suffix: ')' });
    expect(out).toBe('(1, 2)\n(3, 4)\n(5)');
  });

  test('skips empty items and trims', () => {
    expect(columnToList('a\n\n  b  \n', base)).toBe('a, b');
  });

  test('dedupe and sort', () => {
    expect(columnToList('b\na\nb', { ...base, dedupe: true, sort: 'asc' })).toBe('a, b');
  });
});

describe('listToColumn', () => {
  test('splits a delimited list into lines', () => {
    expect(listToColumn('a, b, c', base)).toBe('a\nb\nc');
  });

  test('handles quoted items containing the delimiter', () => {
    const out = listToColumn('"a,b", c, "d"', { ...base, quote: 'double' });
    expect(out).toBe('a,b\nc\nd');
  });

  test('strips prefix/suffix wrapper', () => {
    const out = listToColumn("('1', '2')", { ...base, quote: 'single', prefix: '(', suffix: ')' });
    expect(out).toBe('1\n2');
  });

  test('unescapes doubled quotes', () => {
    expect(parseDelimited("'O''Brien'", ',', "'")).toEqual(["O'Brien"]);
  });
});

describe('round trip', () => {
  test('column -> list -> column preserves items', () => {
    const input = 'apple\nbanana\ncherry';
    const list = columnToList(input, { ...base, quote: 'double' });
    const back = listToColumn(list, { ...base, quote: 'double' });
    expect(back).toBe(input);
  });

  test('convertList dispatches on direction', () => {
    expect(convertList('a\nb', { ...base, direction: 'toList' })).toBe('a, b');
    expect(convertList('a, b', { ...base, direction: 'toColumn' })).toBe('a\nb');
  });
});
