import { describe, test, expect } from 'vitest';
import { jsonFormat, jsonMinify, jsonSortKeys, jsonUnescape, jsonStringify, jsonRepair, parseStrict, FormatError } from './json';

describe('JSON number precision (lossless)', () => {
  test('preserves huge integers exactly', () => {
    const out = jsonFormat('{"n": 12345678901234567890}');
    expect(out).toContain('12345678901234567890');
    expect(out).not.toContain('12345678901234567000');
  });

  test('preserves trailing-zero decimals like 1.10', () => {
    expect(jsonMinify('{"a": 1.10}')).toBe('{"a":1.10}');
  });

  test('minify and format round-trip numbers', () => {
    const src = '{"big":1e400,"small":0.00000001,"keep":100.00}';
    expect(jsonMinify(jsonFormat(src))).toBe('{"big":1e400,"small":0.00000001,"keep":100.00}');
  });
});

describe('JSON strict parsing', () => {
  test('does NOT silently repair trailing commas', () => {
    expect(() => jsonFormat('{"a":1,}')).toThrow(FormatError);
  });

  test('does NOT silently accept single quotes', () => {
    expect(() => jsonFormat("{'a':1}")).toThrow(FormatError);
  });

  test('reports a line/column on invalid input', () => {
    try {
      parseStrict('{\n  "a": 1\n  "b": 2\n}');
      throw new Error('should have thrown');
    } catch (err) {
      expect(err).toBeInstanceOf(FormatError);
      expect(err.line).toBeGreaterThan(1);
    }
  });
});

describe('JSON actions', () => {
  test('sort keys recursively, preserving numbers', () => {
    const out = jsonSortKeys('{"b":1,"a":{"d":2.50,"c":3}}');
    expect(out).toBe('{\n  "a": {\n    "c": 3,\n    "d": 2.50\n  },\n  "b": 1\n}');
  });

  test('unescape a stringified JSON string', () => {
    expect(jsonUnescape('"{\\"a\\":1}"')).toBe('{\n  "a": 1\n}');
  });

  test('stringify/escape JSON into a string', () => {
    expect(jsonStringify('{"a":1}')).toBe('"{\\"a\\":1}"');
  });

  test('repair is explicit and lists fixes', () => {
    const { text, fixes } = jsonRepair("{'a':1,}");
    expect(JSON.parse(text)).toEqual({ a: 1 });
    expect(fixes.length).toBeGreaterThan(0);
  });
});
