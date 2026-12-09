import { FormatError, jsonFormat, jsonMinify } from './json';
import { xmlFormat, xmlMinify } from './xml';
import { prettierFormat, prettierSupports } from './prettier';
import { sqlFormat } from './sql';

export { FormatError } from './json';

// Languages the Format app offers (JSON handled losslessly; others via Prettier
// / sql-formatter / the XML formatter).
export const FORMAT_LANGUAGES = [
  'json',
  'javascript',
  'typescript',
  'jsx',
  'tsx',
  'css',
  'scss',
  'less',
  'html',
  'vue',
  'markdown',
  'yaml',
  'graphql',
  'sql',
  'xml',
];

const MINIFY_LANGS = new Set(['json', 'css', 'html', 'xml', 'javascript']);

export function canMinify(lang) {
  return MINIFY_LANGS.has(lang);
}

// Format `text` for `lang`. Returns the formatted string or throws FormatError
// (with line/column where available) without ever mutating the input.
export async function formatDocument(lang, text, options = {}) {
  const indent = options.indent ?? 2;
  if (!text.trim()) return text;
  switch (lang) {
    case 'json':
      return jsonFormat(text, indent === 'tab' ? '\t' : indent);
    case 'xml':
      return xmlFormat(text, indent === 'tab' ? '\t' : indent);
    case 'sql':
      return sqlFormat(text, options);
    default:
      if (prettierSupports(lang)) return prettierFormat(lang, text, options);
      throw new FormatError(`No formatter available for ${lang}`);
  }
}

export async function minifyDocument(lang, text) {
  if (!text.trim()) return text;
  switch (lang) {
    case 'json':
      return jsonMinify(text);
    case 'xml':
      return xmlMinify(text);
    case 'css':
      return prettierFormat('css', text, { printWidth: 1e6 }).then((s) =>
        s.replace(/\s*([{}:;,])\s*/g, '$1').replace(/;}/g, '}').trim()
      );
    case 'html':
      return text.replace(/>\s+</g, '><').replace(/\s{2,}/g, ' ').trim();
    case 'javascript':
      return prettierFormat('javascript', text, { printWidth: 1e6 });
    default:
      throw new FormatError(`Cannot minify ${lang}`);
  }
}
