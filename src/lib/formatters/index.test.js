import { describe, test, expect } from 'vitest';
import { formatDocument, minifyDocument } from './index';

describe('formatDocument integration', () => {
  test('formats CSS via Prettier', async () => {
    const out = await formatDocument('css', 'a{color:red;margin:0}', { indent: 2 });
    expect(out).toMatch(/a \{/);
    expect(out).toMatch(/color: red;/);
  });

  test('formats JavaScript via Prettier', async () => {
    const out = await formatDocument('javascript', 'const x=[1,2,3]', { indent: 2 });
    expect(out.trim()).toBe('const x = [1, 2, 3];');
  });

  test('formats SQL with dialect + keyword case', async () => {
    const out = await formatDocument('sql', 'select a,b from t where a=1', { dialect: 'postgresql', keywordCase: 'upper' });
    expect(out).toMatch(/SELECT/);
    expect(out).toMatch(/FROM/);
  });

  test('pretty-prints XML', async () => {
    const out = await formatDocument('xml', '<a><b>1</b></a>', { indent: 2 });
    expect(out).toContain('<a>');
    expect(out).toContain('  <b>1</b>');
  });

  test('minifies JSON losslessly', async () => {
    expect(await minifyDocument('json', '{ "a": 1.10 }')).toBe('{"a":1.10}');
  });

  test('does not change input on invalid JSON (throws)', async () => {
    await expect(formatDocument('json', '{bad}')).rejects.toThrow();
  });
});
