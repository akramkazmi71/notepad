import { Suspense, useMemo, useEffect, useRef, useCallback } from 'react';
import { FileText } from 'lucide-react';
import ShellHeader from '../components/ShellHeader';
import CommandPalette from '../components/CommandPalette';
import { useShell } from './store';
import { useHashRoute } from './useHashRoute';
import { APPS, getApp } from './appRegistry';
import { effectiveLanguage } from '../lib/language';
import { jsonFormat, jsonMinify, jsonSortKeys } from '../lib/format';
import { buildShareUrl, decodeShare } from '../lib/share';
import '../App.css';

const isMac = typeof navigator !== 'undefined' && /Mac|iPhone|iPad/.test(navigator.platform);
const mod = isMac ? '⌘' : 'Ctrl';

export default function AppShell() {
  const shell = useShell();
  const { route, navigate } = useHashRoute();
  const paletteOpen = shell.paletteOpen;

  const activeApp = getApp(route);
  const ActiveComponent = activeApp.component;

  const content = shell.activeNote?.content ?? '';
  const effectiveLang = useMemo(
    () => effectiveLanguage(shell.activeNote?.lang ?? 'auto', content),
    [shell.activeNote, content]
  );
  const isJson = effectiveLang === 'json';

  const fileInputRef = useRef(null);

  // Load a shared note from the URL hash on first mount, then clean the hash.
  useEffect(() => {
    const shared = decodeShare(window.location.hash);
    if (shared) {
      shell.newNote({ title: shared.title, content: shared.content });
      history.replaceState(null, '', window.location.pathname + window.location.search);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Navigate, capturing the editor's selection as the next tool's input.
  const go = useCallback(
    (id) => {
      if (route === 'editor' && id !== 'editor') {
        shell.setPendingInput(shell.captureEditorInput());
      }
      shell.pushRecent(`go:${id}`);
      navigate(id);
    },
    [route, shell, navigate]
  );

  // ---- Editor actions (available while the editor is the active app) ----
  const download = useCallback(() => {
    const name = (shell.activeNote?.title || 'textpad').trim() || 'textpad';
    const blob = new Blob([content], { type: 'text/plain' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = name;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(a.href);
  }, [shell.activeNote, content]);

  const share = useCallback(async () => {
    const url = buildShareUrl({ title: shell.activeNote?.title, content });
    try {
      await navigator.clipboard.writeText(url);
      shell.showToast('Share link copied to clipboard');
    } catch {
      window.prompt('Copy this share link:', url);
    }
  }, [shell, content]);

  const openFile = useCallback(() => fileInputRef.current?.click(), []);

  function onFileChosen(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => shell.newNote({ title: file.name, content: String(reader.result ?? '') });
    reader.readAsText(file);
    e.target.value = '';
  }

  const runTransform = useCallback(
    (fn, label) => {
      try {
        shell.updateContent(fn(content));
      } catch (err) {
        shell.showToast(`${label} failed: ${err?.message || 'invalid input'}`);
      }
    },
    [shell, content]
  );

  const format = useCallback(() => {
    if (isJson) runTransform(jsonFormat, 'Format');
    else shell.showToast('No formatter for this language yet (Format app lands in Phase 3)');
  }, [isJson, runTransform, shell]);

  const minify = useCallback(() => runTransform(jsonMinify, 'Minify'), [runTransform]);
  const sortKeys = useCallback(() => runTransform(jsonSortKeys, 'Sort keys'), [runTransform]);

  // ---- Command palette commands ----
  const commands = useMemo(() => {
    const appCommands = APPS.map((app) => ({
      id: `go:${app.id}`,
      label: `Go to ${app.name}`,
      keywords: app.description,
      icon: app.icon,
      run: () => go(app.id),
    }));
    const editorCommands =
      route === 'editor'
        ? [
            { id: 'act:new', label: 'New note', shortcut: `${mod} N`, icon: FileText, run: () => shell.newNote() },
            { id: 'act:find', label: 'Find & replace', shortcut: `${mod} F`, run: () => shell.setShowFind(true) },
            { id: 'act:download', label: 'Download', shortcut: `${mod} S`, run: download },
            { id: 'act:share', label: 'Copy share link', run: share },
            { id: 'act:open', label: 'Open file…', run: openFile },
            { id: 'act:wrap', label: 'Toggle text wrap', run: () => shell.setWrap((v) => !v) },
            { id: 'act:format', label: 'Format', run: format },
            { id: 'act:minify', label: 'Minify JSON', run: minify, disabled: !isJson },
            { id: 'act:sort', label: 'Sort JSON keys', run: sortKeys, disabled: !isJson },
          ]
        : [];
    const all = [
      { id: 'act:sidebar', label: 'Toggle sidebar', shortcut: `${mod} B`, run: () => shell.setSidebarCollapsed((v) => !v) },
      { id: 'act:theme', label: 'Toggle theme', run: () => shell.setTheme((t) => (t === 'dark' ? 'light' : 'dark')) },
      ...editorCommands,
      ...appCommands,
    ];
    // Record every run so the palette can surface recently-used items first.
    return all.map((c) => ({ ...c, run: () => { shell.pushRecent(c.id); c.run(); } }));
  }, [route, shell, go, download, share, openFile, format, minify, sortKeys, isJson]);

  // ---- Global keyboard shortcuts ----
  useEffect(() => {
    function onKey(e) {
      const meta = e.metaKey || e.ctrlKey;
      if (!meta) return;
      const key = e.key.toLowerCase();
      if (key === 'k') {
        e.preventDefault();
        shell.setPaletteOpen((v) => !v);
        return;
      }
      if (route !== 'editor') return;
      if (key === 'f') {
        e.preventDefault();
        shell.setShowFind((v) => !v);
      } else if (key === 's') {
        e.preventDefault();
        download();
      } else if (key === 'b') {
        e.preventDefault();
        shell.setSidebarCollapsed((v) => !v);
      } else if (key === 'n') {
        e.preventDefault();
        shell.newNote();
      }
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [route, shell, download]);

  const editorProps = {
    title: shell.activeNote?.title ?? 'Untitled',
    onRename: (t) => shell.activeId && shell.renameNote(shell.activeId, t),
    onToggleSidebar: () => shell.setSidebarCollapsed((v) => !v),
    onToggleFind: () => shell.setShowFind((v) => !v),
    findActive: shell.showFind,
    wrap: shell.wrap,
    onToggleWrap: () => shell.setWrap((v) => !v),
    onOpen: openFile,
    onDownload: download,
    onShare: share,
    isJson,
    onFormat: format,
    onMinify: minify,
    onSortKeys: sortKeys,
  };

  return (
    <div className="app-container">
      <ShellHeader
        route={route}
        onNavigate={go}
        editor={editorProps}
        theme={shell.theme}
        onToggleTheme={() => shell.setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
        onOpenPalette={() => shell.setPaletteOpen(true)}
      />

      <div className="app-outlet">
        <Suspense fallback={<div className="app-loading">Loading…</div>}>
          <ActiveComponent />
        </Suspense>
      </div>

      {paletteOpen && (
        <CommandPalette
          commands={commands}
          recents={shell.recents}
          onClose={() => shell.setPaletteOpen(false)}
        />
      )}

      <input
        ref={fileInputRef}
        type="file"
        accept=".txt,.md,.json,.js,.jsx,.ts,.tsx,.html,.css,.py,.go,text/*"
        onChange={onFileChosen}
        style={{ display: 'none' }}
      />

      {shell.toast && (
        <div className="toast" role="status">
          {shell.toast}
        </div>
      )}
    </div>
  );
}
