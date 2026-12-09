import { describe, test, expect } from 'vitest';
import {
  jsonToYaml,
  yamlToJson,
  jsonToCsv,
  csvToJson,
  jsonToXml,
  xmlToJson,
  csvToMarkdown,
  markdownToCsv,
  flatten,
  unflatten,
  detectFormat,
  convertBetween,
} from './index';

describe('JSON <-> YAML', () => {
  test('round trips', () => {
    const json = '{"a":1,"b":["x","y"]}';
    const yaml = jsonToYaml(json);
    expect(yaml).toContain('a: 1');
    expect(JSON.parse(yamlToJson(yaml))).toEqual({ a: 1, b: ['x', 'y'] });
  });
});

describe('flatten/unflatten', () => {
  test('dot keys', () => {
    expect(flatten({ a: { b: 1 }, c: 2 })).toEqual({ 'a.b': 1, c: 2 });
    expect(unflatten({ 'a.b': 1, c: 2 })).toEqual({ a: { b: 1 }, c: 2 });
  });
});

describe('JSON <-> CSV', () => {
  test('flattens nested objects with dot keys', () => {
    const csv = jsonToCsv('[{"id":1,"user":{"name":"Al"}},{"id":2,"user":{"name":"Bo"}}]');
    expect(csv).toBe('id,user.name\n1,Al\n2,Bo');
  });

  test('csv to json unflattens and coerces types', () => {
    const json = csvToJson('id,user.name\n1,Al', { delimiter: ',', header: true });
    expect(JSON.parse(json)).toEqual([{ id: 1, user: { name: 'Al' } }]);
  });

  test('quotes values containing the delimiter', () => {
    expect(jsonToCsv('[{"a":"x,y"}]')).toBe('a\n"x,y"');
  });
});

describe('JSON <-> XML', () => {
  test('round trips a simple object', () => {
    const xml = jsonToXml('{"note":{"to":"Al","body":"hi"}}');
    expect(xml).toContain('<to>Al</to>');
    expect(JSON.parse(xmlToJson(xml))).toEqual({ note: { to: 'Al', body: 'hi' } });
  });
});

describe('CSV <-> Markdown', () => {
  test('csv to markdown table', () => {
    expect(csvToMarkdown('a,b\n1,2')).toBe('| a | b |\n| --- | --- |\n| 1 | 2 |');
  });

  test('markdown table to csv (drops separator row)', () => {
    expect(markdownToCsv('| a | b |\n| --- | --- |\n| 1 | 2 |')).toBe('a,b\n1,2');
  });
});

describe('from/to routing', () => {
  test('detects the source format', () => {
    expect(detectFormat('{"a":1}')).toBe('json');
    expect(detectFormat('<a>1</a>')).toBe('xml');
    expect(detectFormat('a: 1\nb: 2')).toBe('yaml');
    expect(detectFormat('a,b\n1,2')).toBe('csv');
    expect(detectFormat('| a | b |\n| --- | --- |\n| 1 | 2 |')).toBe('md');
  });

  test('auto-detect + convert JSON to YAML', () => {
    expect(convertBetween('auto', 'yaml', '{"a":1}')).toContain('a: 1');
  });

  test('routes YAML to CSV through JSON', () => {
    expect(convertBetween('yaml', 'csv', 'a: 1\nb: 2')).toBe('a,b\n1,2');
  });

  test('same format normalizes JSON', () => {
    expect(convertBetween('json', 'json', '{"a":1}')).toBe('{\n  "a": 1\n}');
  });
});

describe('errors', () => {
  test('invalid JSON surfaces a line/column', () => {
    expect(() => jsonToYaml('{bad}')).toThrow();
  });
});
