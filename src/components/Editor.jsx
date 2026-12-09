import { useMemo } from 'react';
import CodeMirror from '@uiw/react-codemirror';
import { EditorView } from '@codemirror/view';
import { linter, lintGutter } from '@codemirror/lint';
import { jsonParseLinter } from '@codemirror/lang-json';
import { search } from '@codemirror/search';
import { languageExtension } from '../lib/language';
import { appearanceExtensions } from '../lib/editorAppearance';

// Line numbers / active line are driven by editor prefs, not basicSetup.
const BASIC_SETUP = {
  lineNumbers: false,
  highlightActiveLineGutter: false,
  highlightActiveLine: false,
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
  searchKeymap: false,
  foldKeymap: true,
  completionKeymap: true,
  lintKeymap: true,
};

// Editor surface for the notes editor: language, wrap, theme, appearance prefs,
// JSON lint, cursor reporting, and drag-and-drop.
export default function Editor({
  value,
  language,
  cmTheme,
  wrap,
  fontSize,
  editorPrefs,
  onChange,
  onCursor,
  onCreateEditor,
  onDropFile,
  children,
}) {
  const extensions = useMemo(() => {
    // Our own VSCode-style find widget drives this search engine; we never open
    // CodeMirror's built-in panel.
    const exts = [search(), languageExtension(language), ...appearanceExtensions(editorPrefs, fontSize)];
    if (wrap) exts.push(EditorView.lineWrapping);
    if (language === 'json') {
      exts.push(lintGutter());
      exts.push(linter(jsonParseLinter()));
    }
    return exts;
  }, [language, wrap, fontSize, editorPrefs]);

  function handleDrop(e) {
    const file = e.dataTransfer?.files?.[0];
    if (!file) return;
    e.preventDefault();
    const reader = new FileReader();
    reader.onload = () => onDropFile?.(file.name, String(reader.result ?? ''));
    reader.readAsText(file);
  }

  return (
    <div className="editor-pane" onDrop={handleDrop} onDragOver={(e) => e.preventDefault()}>
      <CodeMirror
        value={value}
        height="100%"
        theme={cmTheme}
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
