import { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import Header from './components/Header';
import Sidebar from './components/Sidebar';
import StatusBar from './components/StatusBar';
import FindReplace from './components/FindReplace';
import Editor from './components/Editor';
import EmptyState from './components/EmptyState';
import MarkdownPreview from './components/MarkdownPreview';
import CommandPalette from './components/CommandPalette';
import { useNotes } from './hooks/useNotes';
import { usePersistedState } from './hooks/usePersistedState';
import { effectiveLanguage, labelFor } from './lib/language';
import { jsonFormat, jsonMinify, jsonSortKeys } from './lib/format';
import { buildShareUrl, decodeShare } from './lib/share';
import './App.css';

const MIN_FONT = 10;
const MAX_FONT = 28;
const isMac = typeof navigator !== 'undefined' && /Mac|iPhone|iPad/.test(navigator.platform);
const mod = isMac ? '⌘' : 'Ctrl';

function countWords(text) {
  const m = text.trim().match(/\S+/g);
  return m ? m.length : 0;
}

export default function App() {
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
  } = useNotes();

  const [theme, setTheme] = usePersistedState(
    'theme',
    window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark'
  );
  const [wrap, setWrap] = usePersistedState('textWrap', true);
  const [fontSize, setFontSize] = usePersistedState('fontSize', 14);
  const [sidebarCollapsed, setSidebarCollapsed] = usePersistedState('sidebarCollapsed', false);

  const [showFind, setShowFind] = useState(false);
  const [showPalette, setShowPalette] = useState(false);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [cursor, setCursor] = useState({ line: 1, col: 1 });
  const [toast, setToast] = useState(null);

  const editorViewRef = useRef(null);
  const fileInputRef = useRef(null);
  const toastTimer = useRef(null);

  const content = activeNote?.content ?? '';
  const langOverride = activeNote?.lang ?? 'auto';
  const effectiveLang = useMemo(
    () => effectiveLanguage(langOverride, content),
    [langOverride, content]
  );
  const isJson = effectiveLang === 'json';
  const isMarkdown = effectiveLang === 'markdown';

  const words = useMemo(() => countWords(content), [content]);
  const chars = content.length;

  // Apply + persist theme on the document body.
  useEffect(() => {
    document.body.setAttribute('data-theme', theme);
  }, [theme]);

  // Markdown preview only makes sense in Markdown mode.
  useEffect(() => {
    if (!isMarkdown && previewOpen) setPreviewOpen(false);
  }, [isMarkdown, previewOpen]);

  // Load a shared note from the URL hash on first mount.
  useEffect(() => {
    const shared = decodeShare(window.location.hash);
    if (shared) {
      newNote({ title: shared.title, content: shared.content });
      history.replaceState(null, '', window.location.pathname + window.location.search);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function showToast(message) {
    setToast(message);
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(null), 2000);
  }

  const download = useCallback(() => {
    const name = (activeNote?.title || 'textpad').trim() || 'textpad';
    const blob = new Blob([content], { type: 'text/plain' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = name;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(a.href);
  }, [activeNote, content]);

  const share = useCallback(async () => {
    const url = buildShareUrl({ title: activeNote?.title, content });
    try {
      await navigator.clipboard.writeText(url);
      showToast('Share link copied to clipboard');
    } catch {
      showToast('Could not copy — copy from the address bar');
      window.prompt('Copy this share link:', url);
    }
  }, [activeNote, content]);

  const openFile = useCallback(() => fileInputRef.current?.click(), []);

  function onFileChosen(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      newNote({ title: file.name, content: String(reader.result ?? '') });
    };
    reader.readAsText(file);
    e.target.value = '';
  }

  function runTransform(fn, label) {
    try {
      updateContent(fn(content));
    } catch (err) {
      showToast(`${label} failed: ${err?.message || 'invalid input'}`);
    }
  }

  const format = useCallback(() => {
    if (isJson) runTransform(jsonFormat, 'Format');
    else showToast(`No formatter for ${labelFor(effectiveLang)} yet`);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isJson, effectiveLang, content]);

  const minify = useCallback(() => runTransform(jsonMinify, 'Minify'), [content]);
  const sortKeys = useCallback(() => runTransform(jsonSortKeys, 'Sort keys'), [content]);

  const handleCursor = useCallback((next) => {
    setCursor((prev) =>
      prev.line === next.line && prev.col === next.col ? prev : next
    );
  }, []);

  const changeFont = useCallback(
    (delta) => setFontSize((f) => Math.min(MAX_FONT, Math.max(MIN_FONT, f + delta))),
    [setFontSize]
  );

  const commands = useMemo(
    () => [
      { id: 'new', label: 'New note', shortcut: `${mod} N`, run: () => newNote() },
      { id: 'find', label: 'Find & replace', shortcut: `${mod} F`, run: () => setShowFind(true) },
      { id: 'download', label: 'Download', shortcut: `${mod} S`, run: download },
      { id: 'share', label: 'Copy share link', run: share },
      { id: 'open', label: 'Open file…', run: openFile },
      { id: 'sidebar', label: 'Toggle sidebar', shortcut: `${mod} B`, run: () => setSidebarCollapsed((v) => !v) },
      { id: 'wrap', label: 'Toggle text wrap', run: () => setWrap((v) => !v) },
      { id: 'theme', label: 'Toggle theme', run: () => setTheme((t) => (t === 'dark' ? 'light' : 'dark')) },
      { id: 'format', label: 'Format', run: format },
      { id: 'minify', label: 'Minify JSON', run: minify, disabled: !isJson },
      { id: 'sort', label: 'Sort JSON keys', run: sortKeys, disabled: !isJson },
      { id: 'font-inc', label: 'Increase font size', run: () => changeFont(1) },
      { id: 'font-dec', label: 'Decrease font size', run: () => changeFont(-1) },
      { id: 'preview', label: 'Toggle Markdown preview', run: () => setPreviewOpen((v) => !v), disabled: !isMarkdown },
    ],
    [newNote, download, share, openFile, format, minify, sortKeys, changeFont, isJson, isMarkdown, setSidebarCollapsed, setWrap, setTheme]
  );

  // Global keyboard shortcuts.
  useEffect(() => {
    function onKey(e) {
      const meta = e.metaKey || e.ctrlKey;
      if (!meta) return;
      const key = e.key.toLowerCase();
      if (key === 'k') {
        e.preventDefault();
        setShowPalette((v) => !v);
      } else if (key === 'f') {
        e.preventDefault();
        setShowFind((v) => !v);
      } else if (key === 's') {
        e.preventDefault();
        download();
      } else if (key === 'b') {
        e.preventDefault();
        setSidebarCollapsed((v) => !v);
      } else if (key === 'n') {
        e.preventDefault();
        newNote();
      }
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [download, newNote, setSidebarCollapsed]);

  return (
    <div className="app-container">
      <Header
        title={activeNote?.title ?? 'Untitled'}
        onRename={(t) => activeId && renameNote(activeId, t)}
        onToggleSidebar={() => setSidebarCollapsed((v) => !v)}
        onToggleFind={() => setShowFind((v) => !v)}
        findActive={showFind}
        wrap={wrap}
        onToggleWrap={() => setWrap((v) => !v)}
        theme={theme}
        onToggleTheme={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
        onOpen={openFile}
        onDownload={download}
        onShare={share}
        isJson={isJson}
        onFormat={format}
        onMinify={minify}
        onSortKeys={sortKeys}
      />

      {showFind && (
        <FindReplace
          viewRef={editorViewRef}
          text={content}
          onChangeText={updateContent}
          onClose={() => setShowFind(false)}
        />
      )}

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
              theme={theme}
              wrap={wrap}
              fontSize={fontSize}
              onChange={updateContent}
              onCursor={handleCursor}
              onCreateEditor={(view) => {
                editorViewRef.current = view;
              }}
              onDropFile={(name, text) => newNote({ title: name, content: text })}
            >
              {content.length === 0 && <EmptyState />}
            </Editor>
            {previewOpen && isMarkdown && <MarkdownPreview content={content} />}
          </div>
        </main>
      </div>

      <StatusBar
        saveStatus={saveStatus}
        cursor={cursor}
        words={words}
        chars={chars}
        langOverride={langOverride}
        effectiveLang={effectiveLang}
        onLangChange={(lang) => activeId && setNoteLang(activeId, lang)}
        fontSize={fontSize}
        onFontSize={changeFont}
        isMarkdown={isMarkdown}
        previewOpen={previewOpen}
        onTogglePreview={() => setPreviewOpen((v) => !v)}
      />

      {showPalette && (
        <CommandPalette commands={commands} onClose={() => setShowPalette(false)} />
      )}

      <input
        ref={fileInputRef}
        type="file"
        accept=".txt,.md,.json,.js,.jsx,.ts,.tsx,.html,.css,.py,.go,text/*"
        onChange={onFileChosen}
        style={{ display: 'none' }}
      />

      {toast && <div className="toast" role="status">{toast}</div>}
    </div>
  );
}
