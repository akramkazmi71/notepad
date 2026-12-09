import { describe, test, expect } from 'vitest';
import { normalizeForDiff, unifiedDiff, diffSummary, sizeInfo } from './diff';

describe('diff helpers', () => {
  test('normalize ignores whitespace, case and EOL', () => {
    expect(normalizeForDiff('A  B', { ignoreWhitespace: true })).toBe('A B');
    expect(normalizeForDiff('ABC', { ignoreCase: true })).toBe('abc');
    expect(normalizeForDiff('a\r\nb', { ignoreEol: true })).toBe('a\nb');
  });

  test('unified diff is in patch format', () => {
    const patch = unifiedDiff('a\nb\nc\n', 'a\nB\nc\n');
    expect(patch).toContain('@@');
    expect(patch).toContain('-b');
    expect(patch).toContain('+B');
  });

  test('summary counts added and removed lines', () => {
    const s = diffSummary('a\nb\nc\n', 'a\nx\nc\nd\n');
    expect(s.added).toBe(2); // x, d
    expect(s.removed).toBe(1); // b
  });

  test('ignore-whitespace makes whitespace-only changes vanish', () => {
    const a = normalizeForDiff('a   b', { ignoreWhitespace: true });
    const b = normalizeForDiff('a b', { ignoreWhitespace: true });
    expect(diffSummary(a, b)).toMatchObject({ added: 0, removed: 0 });
  });

  test('sizeInfo flags large inputs', () => {
    expect(sizeInfo('a', 'b').large).toBe(false);
    expect(sizeInfo('x'.repeat(3_000_000), 'y'.repeat(3_000_000)).large).toBe(true);
  });
});
