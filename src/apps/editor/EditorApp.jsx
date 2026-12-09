import { useMemo, useCallback, useEffect } from 'react';
import Sidebar from '../../components/Sidebar';
import StatusBar from '../../components/StatusBar';
import Editor from '../../components/Editor';
import EmptyState from '../../components/EmptyState';
import MarkdownPreview from '../../components/MarkdownPreview';
import FindWidget from '../../components/FindWidget';
import { useShell } from '../../main/store';
import { effectiveLanguage } from '../../lib/language';

const MIN_FONT = 10;
const MAX_FONT = 28;

function countWords(text) {
  const m = text.trim().match(/\S+/g);
  return m ? m.length : 0;
}

// The home-base editor, rendered inside the app shell. All persistent state
// (notes, theme, wrap, font size, cursor) lives in the shell store so it
// survives switching to another app and back.
export default function EditorApp() {
  const shell = useShell();
  const {
    notes,
    activeNote,
    activeId,
    saveStatus,
    setActiveId,
    updateContent,
    renameNote,
    setNoteLang,
    newNote,
    deleteNote,
    cmTheme,
    editorPrefs,
    wrap,
    fontSize,
    setFontSize,
    sidebarCollapsed,
    showFind,
    setShowFind,
    findReplaceMode,
    findSignal,
    previewOpen,
    setPreviewOpen,
    cursor,
    setCursor,
    editorViewRef,
    editorPosRef,
  } = shell;

  const content = activeNote?.content ?? '';
  const langOverride = activeNote?.lang ?? 'auto';
  const effectiveLang = useMemo(
    () => effectiveLanguage(langOverride, content),
    [langOverride, content]
  );
  const isMarkdown = effectiveLang === 'markdown';
  const words = useMemo(() => countWords(content), [content]);

  const handleCursor = useCallback(
    (next) => {
      editorPosRef.current.head =
        editorViewRef.current?.state.selection.main.head ?? editorPosRef.current.head;
      setCursor((prev) =>
        prev.line === next.line && prev.col === next.col ? prev : next
      );
    },
    [setCursor, editorPosRef, editorViewRef]
  );

  // Clear the shared view ref when the editor unmounts (on app switch) so tools
  // route "Send to editor" through the persisted note instead of dispatching
  // into a destroyed CodeMirror view.
  useEffect(() => {
    return () => {
      editorViewRef.current = null;
    };
  }, [editorViewRef]);

  const handleCreateEditor = useCallback(
    (view) => {
      editorViewRef.current = view;
      // Restore cursor + scroll from the last time the editor was open.
      const { head, scrollTop } = editorPosRef.current;
      const safeHead = Math.min(head, view.state.doc.length);
      if (safeHead > 0) {
        view.dispatch({ selection: { anchor: safeHead }, scrollIntoView: false });
      }
      requestAnimationFrame(() => {
        view.scrollDOM.scrollTop = scrollTop;
      });
      view.scrollDOM.addEventListener('scroll', () => {
        editorPosRef.current.scrollTop = view.scrollDOM.scrollTop;
      });
    },
    [editorViewRef, editorPosRef]
  );

  const changeFont = useCallback(
    (delta) => setFontSize((f) => Math.min(MAX_FONT, Math.max(MIN_FONT, f + delta))),
    [setFontSize]
  );

  return (
    <div className="editor-app">
      <div className="workspace">
        <Sidebar
          collapsed={sidebarCollapsed}
          notes={notes}
          activeId={activeId}
          onSelect={setActiveId}
          onNew={newNote}
          onRename={renameNote}
          onDelete={deleteNote}
        />

        <main className="editor-area">
          <div className={`editor-split ${previewOpen ? 'split' : ''}`}>
            <Editor
              value={content}
              language={effectiveLang}
              cmTheme={cmTheme}
              wrap={wrap}
              fontSize={fontSize}
              editorPrefs={editorPrefs}
              onChange={updateContent}
              onCursor={handleCursor}
              onCreateEditor={handleCreateEditor}
              onDropFile={(name, text) => newNote({ title: name, content: text })}
            >
              {content.length === 0 && <EmptyState />}
              {showFind && (
                <FindWidget
                  viewRef={editorViewRef}
                  replaceMode={findReplaceMode}
                  focusSignal={findSignal}
                  onClose={() => setShowFind(false)}
                />
              )}
            </Editor>
            {previewOpen && isMarkdown && <MarkdownPreview content={content} />}
          </div>
        </main>
      </div>

      <StatusBar
        saveStatus={saveStatus}
        cursor={cursor}
        words={words}
        chars={content.length}
        langOverride={langOverride}
        effectiveLang={effectiveLang}
        onLangChange={(lang) => activeId && setNoteLang(activeId, lang)}
        fontSize={fontSize}
        onFontSize={changeFont}
        isMarkdown={isMarkdown}
        previewOpen={previewOpen}
        onTogglePreview={() => setPreviewOpen((v) => !v)}
      />
    </div>
  );
}
