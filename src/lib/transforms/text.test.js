import { describe, test, expect } from 'vitest';
import {
  sortLines,
  removeDuplicates,
  removeEmptyLines,
  trimLines,
  reverseLines,
  changeCase,
  naturalCompare,
} from './text';
import { splitLines, joinLines, mapLines } from './lines';

describe('line transforms', () => {
  test('empty input stays empty', () => {
    expect(sortLines('')).toBe('');
    expect(removeDuplicates('')).toBe('');
    expect(trimLines('')).toBe('');
  });

  test('preserves trailing newline', () => {
    expect(sortLines('b\na\n')).toBe('a\nb\n');
    expect(sortLines('b\na')).toBe('a\nb');
  });

  test('preserves CRLF line endings', () => {
    const out = sortLines('b\r\na\r\n');
    expect(out).toBe('a\r\nb\r\n');
    expect(out.includes('\r\n')).toBe(true);
  });

  test('handles unicode', () => {
    expect(sortLines('zebra\nädam\napple', { mode: 'alpha' })).toContain('ädam');
    expect(changeCase('café', 'upper')).toBe('CAFÉ');
  });

  test('natural sort orders item2 before item10', () => {
    expect(sortLines('item10\nitem2\nitem1', { mode: 'natural' })).toBe('item1\nitem2\nitem10');
    expect(naturalCompare('item2', 'item10')).toBeLessThan(0);
  });

  test('numeric and length sort', () => {
    expect(sortLines('30\n4\n200', { mode: 'numeric' })).toBe('4\n30\n200');
    expect(sortLines('aaa\na\naa', { mode: 'length' })).toBe('a\naa\naaa');
  });

  test('descending sort', () => {
    expect(sortLines('a\nb\nc', { direction: 'desc' })).toBe('c\nb\na');
  });

  test('remove duplicates keeps first occurrence, case-insensitive by default', () => {
    expect(removeDuplicates('a\nA\nb\na')).toBe('a\nb');
    expect(removeDuplicates('a\nA', { caseSensitive: true })).toBe('a\nA');
  });

  test('remove empty lines and trim lines', () => {
    expect(removeEmptyLines('a\n\n  \nb')).toBe('a\nb');
    expect(trimLines('  a  \n b ')).toBe('a\nb');
  });

  test('reverse lines', () => {
    expect(reverseLines('a\nb\nc')).toBe('c\nb\na');
  });

  test('change case variants', () => {
    expect(changeCase('hello world', 'upper')).toBe('HELLO WORLD');
    expect(changeCase('Hello World', 'snake')).toBe('hello_world');
    expect(changeCase('hello world', 'camel')).toBe('helloWorld');
    expect(changeCase('Hello World', 'kebab')).toBe('hello-world');
  });

  test('large input sorts in well under a second', () => {
    const n = 100000;
    const lines = Array.from({ length: n }, (_, i) => `line${n - i}`);
    const input = lines.join('\n');
    const start = performance.now();
    const out = sortLines(input, { mode: 'natural' });
    expect(performance.now() - start).toBeLessThan(1000);
    expect(out.startsWith('line1\n')).toBe(true);
  });
});

describe('line helpers round-trip', () => {
  test('splitLines/joinLines round-trips with CRLF and trailing newline', () => {
    for (const sample of ['a\nb', 'a\nb\n', 'a\r\nb\r\n', '', 'single', 'x\n']) {
      expect(joinLines(splitLines(sample))).toBe(sample);
    }
  });

  test('mapLines preserves structure', () => {
    expect(mapLines('a\nb\n', (l) => l.map((x) => x.toUpperCase()))).toBe('A\nB\n');
  });
});
