import { useMemo } from 'react';
import CodeMirror from '@uiw/react-codemirror';
import { EditorView } from '@codemirror/view';
import { oneDark } from '@codemirror/theme-one-dark';
import { linter, lintGutter } from '@codemirror/lint';
import { languageExtension } from '../../lib/language';
import { useShell } from '../../main/store';

// Map Format-app language ids to the closest CodeMirror language extension.
const LANG_ALIAS = {
  jsx: 'javascript',
  tsx: 'typescript',
  scss: 'css',
  less: 'css',
  vue: 'html',
  xml: 'html',
};

const BASIC_SETUP = {
  lineNumbers: true,
  highlightActiveLine: false,
  foldGutter: true,
  bracketMatching: true,
  closeBrackets: false,
  autocompletion: false,
  searchKeymap: false,
  highlightSelectionMatches: false,
};

// A CodeMirror editor for tool panes: language highlighting, optional read-only,
// and externally-supplied diagnostics (e.g. a format error) shown inline.
export default function CodeEditor({ value, onChange, language = 'plaintext', readOnly = false, diagnostics, ariaLabel }) {
  const { theme, fontSize } = useShell();

  const extensions = useMemo(() => {
    const exts = [languageExtension(LANG_ALIAS[language] ?? language), EditorView.lineWrapping];
    exts.push(EditorView.theme({ '&': { fontSize: `${fontSize ?? 14}px` } }));
    if (diagnostics) {
      exts.push(lintGutter());
      exts.push(
        linter((view) => {
          const doc = view.state.doc;
          return (diagnostics || [])
            .filter((d) => d.line)
            .map((d) => {
              const line = doc.line(Math.min(d.line, doc.lines));
              const from = Math.min(line.from + ((d.column ?? 1) - 1), line.to);
              return { from, to: Math.min(from + 1, doc.length), severity: d.severity ?? 'error', message: d.message };
            });
        })
      );
    }
    return exts;
  }, [language, fontSize, diagnostics]);

  return (
    <CodeMirror
      value={value}
      height="100%"
      theme={theme === 'dark' ? oneDark : 'light'}
      readOnly={readOnly}
      editable={!readOnly}
      onChange={onChange}
      extensions={extensions}
      basicSetup={BASIC_SETUP}
      className="tool-codemirror"
      aria-label={ariaLabel}
    />
  );
}
