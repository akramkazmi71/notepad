import {
  EditorView,
  lineNumbers,
  highlightActiveLine,
  highlightActiveLineGutter,
  MatchDecorator,
  Decoration,
  ViewPlugin,
} from '@codemirror/view';
import { indentationMarkers } from '@replit/codemirror-indentation-markers';

// Font families. Web fonts are loaded on demand (see ensureFont); the system
// stack needs no download.
export const FONT_FAMILIES = [
  { id: 'system', label: 'System monospace', stack: 'ui-monospace, SFMono-Regular, Menlo, Consolas, monospace' },
  { id: 'jetbrains', label: 'JetBrains Mono', stack: "'JetBrains Mono', monospace", font: 'JetBrains+Mono:wght@400;500' },
  { id: 'fira', label: 'Fira Code', stack: "'Fira Code', monospace", font: 'Fira+Code:wght@400;500' },
  { id: 'source', label: 'Source Code Pro', stack: "'Source Code Pro', monospace", font: 'Source+Code+Pro:wght@400;500' },
  { id: 'ibm', label: 'IBM Plex Mono', stack: "'IBM Plex Mono', monospace", font: 'IBM+Plex+Mono:wght@400;500' },
];

export function ensureFont(id) {
  const f = FONT_FAMILIES.find((x) => x.id === id);
  if (!f?.font || typeof document === 'undefined') return;
  const href = `https://fonts.googleapis.com/css2?family=${f.font}&display=swap`;
  if (document.querySelector(`link[data-font="${id}"]`)) return;
  const link = document.createElement('link');
  link.rel = 'stylesheet';
  link.href = href;
  link.setAttribute('data-font', id);
  document.head.appendChild(link);
}

function fontStack(id) {
  return FONT_FAMILIES.find((x) => x.id === id)?.stack ?? FONT_FAMILIES[0].stack;
}

// Reveal whitespace with a faint background mark (safe: doesn't alter the doc).
const wsMatcher = new MatchDecorator({
  regexp: /[\t ]+/g,
  decoration: Decoration.mark({ class: 'cm-ws' }),
});
const whitespacePlugin = ViewPlugin.fromClass(
  class {
    constructor(view) {
      this.decorations = wsMatcher.createDeco(view);
    }
    update(u) {
      this.decorations = wsMatcher.updateDeco(u, this.decorations);
    }
  },
  { decorations: (v) => v.decorations }
);

// Build the CodeMirror extensions for the user's editor-appearance prefs.
export function appearanceExtensions(prefs, fontSize) {
  ensureFont(prefs.fontFamily);
  const exts = [
    EditorView.theme({
      '&': { fontSize: `${fontSize}px` },
      '.cm-scroller': {
        fontFamily: fontStack(prefs.fontFamily),
        lineHeight: String(prefs.lineHeight ?? 1.5),
        fontFeatureSettings: prefs.ligatures ? '"liga" 1, "calt" 1' : '"liga" 0, "calt" 0',
      },
    }),
  ];
  if (prefs.lineNumbers !== false) exts.push(lineNumbers());
  if (prefs.highlightActiveLine !== false) exts.push(highlightActiveLine(), highlightActiveLineGutter());
  if (prefs.showWhitespace) exts.push(whitespacePlugin);
  if (prefs.indentGuides) exts.push(indentationMarkers());
  return exts;
}
