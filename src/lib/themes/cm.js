import { createTheme } from '@uiw/codemirror-themes';
import { tags as t } from '@lezer/highlight';
import { getTheme } from './registry';

const cache = new Map();

// Build (and cache) a CodeMirror theme extension from a theme's editor palette.
// This is where "one theme definition" also produces the editor theme + syntax
// highlight style.
export function cmThemeFor(id) {
  if (cache.has(id)) return cache.get(id);
  const theme = getTheme(id);
  const e = theme.editor;
  const ext = createTheme({
    theme: theme.base === 'light' ? 'light' : 'dark',
    settings: {
      background: e.bg,
      foreground: e.fg,
      caret: e.caret,
      selection: e.selection,
      selectionMatch: e.selection,
      lineHighlight: e.lineHighlight,
      gutterBackground: e.gutterBg,
      gutterForeground: e.gutterFg,
      fontFamily: 'inherit',
    },
    styles: [
      { tag: [t.comment, t.lineComment, t.blockComment], color: e.comment, fontStyle: 'italic' },
      { tag: [t.keyword, t.modifier, t.controlKeyword, t.operatorKeyword], color: e.keyword },
      { tag: [t.string, t.special(t.string), t.docString], color: e.string },
      { tag: [t.number, t.bool, t.null, t.atom], color: e.number },
      { tag: [t.variableName, t.propertyName], color: e.variable },
      { tag: [t.function(t.variableName), t.function(t.propertyName), t.labelName], color: e.func },
      { tag: [t.typeName, t.className, t.namespace], color: e.type },
      { tag: [t.operator, t.punctuation, t.separator], color: e.operator },
      { tag: [t.tagName], color: e.tag },
      { tag: [t.attributeName], color: e.attribute },
      { tag: [t.heading], color: e.func, fontWeight: 'bold' },
      { tag: [t.link, t.url], color: e.keyword, textDecoration: 'underline' },
      { tag: [t.invalid], color: theme.ui.danger },
    ],
  });
  cache.set(id, ext);
  return ext;
}
