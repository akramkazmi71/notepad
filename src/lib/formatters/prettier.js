import { FormatError } from './json';

// language id -> Prettier parser + the plugin modules it needs. Plugins are
// lazy-imported so none of Prettier loads until a format is actually run.
const PRETTIER_LANGS = {
  javascript: { parser: 'babel', plugins: ['babel', 'estree'] },
  jsx: { parser: 'babel', plugins: ['babel', 'estree'] },
  typescript: { parser: 'typescript', plugins: ['typescript', 'estree'] },
  tsx: { parser: 'typescript', plugins: ['typescript', 'estree'] },
  css: { parser: 'css', plugins: ['postcss'] },
  scss: { parser: 'scss', plugins: ['postcss'] },
  less: { parser: 'less', plugins: ['postcss'] },
  html: { parser: 'html', plugins: ['html'] },
  vue: { parser: 'vue', plugins: ['html'] },
  markdown: { parser: 'markdown', plugins: ['markdown'] },
  yaml: { parser: 'yaml', plugins: ['yaml'] },
  graphql: { parser: 'graphql', plugins: ['graphql'] },
};

export function prettierSupports(lang) {
  return Boolean(PRETTIER_LANGS[lang]);
}

const PLUGIN_LOADERS = {
  babel: () => import('prettier/plugins/babel'),
  estree: () => import('prettier/plugins/estree'),
  typescript: () => import('prettier/plugins/typescript'),
  postcss: () => import('prettier/plugins/postcss'),
  html: () => import('prettier/plugins/html'),
  markdown: () => import('prettier/plugins/markdown'),
  yaml: () => import('prettier/plugins/yaml'),
  graphql: () => import('prettier/plugins/graphql'),
};

export async function prettierFormat(lang, text, options = {}) {
  const config = PRETTIER_LANGS[lang];
  if (!config) throw new FormatError(`Prettier does not support ${lang}`);
  const [{ format }, ...plugins] = await Promise.all([
    import('prettier/standalone'),
    ...config.plugins.map((p) => PLUGIN_LOADERS[p]()),
  ]);
  const { indent = 2, printWidth = 80, singleQuote = false, trailingComma = 'all' } = options;
  try {
    return await format(text, {
      parser: config.parser,
      plugins,
      tabWidth: indent === 'tab' ? 2 : indent,
      useTabs: indent === 'tab',
      printWidth,
      singleQuote,
      trailingComma,
    });
  } catch (err) {
    const loc = err?.loc?.start;
    throw new FormatError(
      (err?.message || 'Formatting failed').split('\n')[0],
      loc?.line,
      loc?.column
    );
  }
}
