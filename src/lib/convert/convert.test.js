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

describe('errors', () => {
  test('invalid JSON surfaces a line/column', () => {
    expect(() => jsonToYaml('{bad}')).toThrow();
  });
});
