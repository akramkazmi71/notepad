import { useMemo } from 'react';
import CodeMirror from '@uiw/react-codemirror';
import { EditorView } from '@codemirror/view';
import { oneDark } from '@codemirror/theme-one-dark';
import { linter, lintGutter } from '@codemirror/lint';
import { jsonParseLinter } from '@codemirror/lang-json';
import { languageExtension } from '../lib/language';

// Stable reference so CodeMirror doesn't reconfigure on every render.
const BASIC_SETUP = {
  lineNumbers: true,
  highlightActiveLineGutter: true,
  highlightActiveLine: true,
  foldGutter: true,
  dropCursor: true,
  allowMultipleSelections: true,
  indentOnInput: true,
  bracketMatching: true,
  closeBrackets: true,
  autocompletion: true,
  rectangularSelection: true,
  crosshairCursor: true,
  highlightSelectionMatches: true,
  closeBracketsKeymap: true,
  // Our own Cmd/Ctrl+F toolbar replaces CodeMirror's search panel.
  searchKeymap: false,
  foldKeymap: true,
  completionKeymap: true,
  lintKeymap: true,
};

// Thin wrapper around @uiw/react-codemirror that wires language, wrap, theme,
// font size, JSON linting, cursor reporting, and drag-and-drop.
export default function Editor({
  value,
  language,
  theme,
  wrap,
  fontSize,
  onChange,
  onCursor,
  onCreateEditor,
  onDropFile,
  children,
}) {
  const extensions = useMemo(() => {
    const exts = [languageExtension(language)];
    if (wrap) exts.push(EditorView.lineWrapping);
    if (language === 'json') {
      exts.push(lintGutter());
      exts.push(linter(jsonParseLinter()));
    }
    exts.push(
      EditorView.theme({
        '&': { fontSize: `${fontSize}px` },
        '.cm-content': { fontSize: `${fontSize}px` },
      })
    );
    return exts;
  }, [language, wrap, fontSize]);

  function handleDrop(e) {
    const file = e.dataTransfer?.files?.[0];
    if (!file) return;
    e.preventDefault();
    const reader = new FileReader();
    reader.onload = () => onDropFile?.(file.name, String(reader.result ?? ''));
    reader.readAsText(file);
  }

  return (
    <div
      className="editor-pane"
      onDrop={handleDrop}
      onDragOver={(e) => e.preventDefault()}
    >
      <CodeMirror
        value={value}
        height="100%"
        theme={theme === 'dark' ? oneDark : 'light'}
        onChange={onChange}
        onUpdate={(vu) => {
          if (!onCursor) return;
          const head = vu.state.selection.main.head;
          const line = vu.state.doc.lineAt(head);
          onCursor({ line: line.number, col: head - line.from + 1 });
        }}
        extensions={extensions}
        onCreateEditor={onCreateEditor}
        basicSetup={BASIC_SETUP}
        className="codemirror-wrapper"
      />
      {children}
    </div>
  );
}
