import { Suspense, useMemo, useEffect, useRef, useCallback } from 'react';
import { FileText } from 'lucide-react';
import ShellHeader from '../components/ShellHeader';
import CommandPalette from '../components/CommandPalette';
import TaskDrawer from '../components/TaskDrawer';
import { useShell } from './store';
import { useHashRoute } from './useHashRoute';
import { APPS, getApp, ROUTE_ALIASES } from './appRegistry';
import { effectiveLanguage } from '../lib/language';
import { formatDocument, minifyDocument } from '../lib/formatters';
import { jsonSortKeys } from '../lib/formatters/json';
import { buildShareUrl, decodeShare } from '../lib/share';
import { storageInfo, lastBackup, downloadBackup } from '../lib/backup';
import { THEMES } from '../lib/themes/registry';
import { pickTheme } from '../lib/themes/settings';
import {
  sortLines,
  removeDuplicates,
  removeEmptyLines,
  trimLines,
  reverseLines,
  changeCase,
  countLines,
} from '../lib/transforms/text';
import '../App.css';

const isMac = typeof navigator !== 'undefined' && /Mac|iPhone|iPad/.test(navigator.platform);
const mod = isMac ? '⌘' : 'Ctrl';

export default function AppShell() {
  const shell = useShell();
  const { route, navigate } = useHashRoute();
  const paletteOpen = shell.paletteOpen;

  // Redirect old/merged routes (#/timer → #/time, #/list → #/lines, …) so
  // existing bookmarks land on the current hub.
  useEffect(() => {
    const canonical = ROUTE_ALIASES[route];
    if (canonical) navigate(canonical, { replace: true });
  }, [route, navigate]);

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

  // Gentle once-per-session nudge to back up, if there's data and it's been a
  // while (or never). Data lives only in this browser, so this guards against
  // losing it to a cache clear.
  useEffect(() => {
    try {
      if (sessionStorage.getItem('textpad.backupNudged')) return;
      const { keyCount } = storageInfo();
      const last = lastBackup();
      const overdue = !last || Date.now() - last > 14 * 86400000;
      if (keyCount >= 3 && overdue) {
        sessionStorage.setItem('textpad.backupNudged', '1');
        setTimeout(() => shell.showToast('Tip: back up your data in Settings (the gear icon)'), 1500);
      }
    } catch {
      /* storage unavailable */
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

  const openSearch = useCallback(() => shell.openFind(false), [shell]);
  const openReplace = useCallback(() => shell.openFind(true), [shell]);

  function onFileChosen(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => shell.newNote({ title: file.name, content: String(reader.result ?? '') });
    reader.readAsText(file);
    e.target.value = '';
  }

  // Apply an async document transform (format/minify) to the editor's selection
  // or whole document. Never mutates the text if the transform throws.
  const applyAsync = useCallback(
    async (fn, label) => {
      const view = shell.editorViewRef.current;
      const sel = view?.state.selection.main;
      const useSel = view && sel && !sel.empty;
      const from = useSel ? sel.from : 0;
      const to = useSel ? sel.to : view ? view.state.doc.length : content.length;
      const src = view ? view.state.doc.sliceString(from, to) : content;
      try {
        const out = await fn(src);
        if (view) {
          view.dispatch({ changes: { from, to, insert: out }, selection: { anchor: from, head: from + out.length } });
          view.focus();
        } else {
          shell.updateContent(out);
        }
        shell.showToast(`${label} done`);
      } catch (err) {
        shell.showToast(`${label} failed: ${err?.message || 'invalid input'}${err?.line ? ` (line ${err.line})` : ''}`);
      }
    },
    [shell, content]
  );

  const format = useCallback(
    () => applyAsync((src) => formatDocument(effectiveLang, src, { indent: 2 }), 'Format'),
    [applyAsync, effectiveLang]
  );
  const minify = useCallback(
    () => applyAsync((src) => minifyDocument(effectiveLang, src), 'Minify'),
    [applyAsync, effectiveLang]
  );
  const sortKeys = useCallback(
    () => applyAsync(async (src) => jsonSortKeys(src), 'Sort keys'),
    [applyAsync]
  );

  // Apply a pure line transform to the editor's selection (or whole document)
  // as a single undoable transaction, then toast a summary.
  const applyEditorTransform = useCallback(
    (fn, summarize) => {
      const view = shell.editorViewRef.current;
      if (!view) {
        const after = fn(content);
        shell.updateContent(after);
        shell.showToast(summarize(content, after));
        return;
      }
      const sel = view.state.selection.main;
      const from = sel.empty ? 0 : sel.from;
      const to = sel.empty ? view.state.doc.length : sel.to;
      const before = view.state.doc.sliceString(from, to);
      const after = fn(before);
      view.dispatch({
        changes: { from, to, insert: after },
        selection: { anchor: from, head: from + after.length },
      });
      view.focus();
      shell.showToast(summarize(before, after));
    },
    [shell, content]
  );

  const quickActions = useMemo(
    () => [
      { id: 'q:sortAsc', label: 'Sort A → Z', fn: (t) => sortLines(t, { direction: 'asc' }), sum: (i, o) => `Sorted ${countLines(o)} lines` },
      { id: 'q:sortDesc', label: 'Sort Z → A', fn: (t) => sortLines(t, { direction: 'desc' }), sum: (i, o) => `Sorted ${countLines(o)} lines` },
      { id: 'q:dedupe', label: 'Remove duplicates', fn: (t) => removeDuplicates(t), sum: (i, o) => `Removed ${countLines(i) - countLines(o)} duplicates` },
      { id: 'q:empty', label: 'Remove empty lines', fn: removeEmptyLines, sum: (i, o) => `Removed ${countLines(i) - countLines(o)} empty lines` },
      { id: 'q:trim', label: 'Trim lines', fn: trimLines, sum: (i, o) => `Trimmed ${countLines(o)} lines` },
      { id: 'q:reverse', label: 'Reverse lines', fn: reverseLines, sum: (i, o) => `Reversed ${countLines(o)} lines` },
      { id: 'q:upper', label: 'Change case: UPPERCASE', fn: (t) => changeCase(t, 'upper'), sum: () => 'Changed to UPPERCASE' },
      { id: 'q:lower', label: 'Change case: lowercase', fn: (t) => changeCase(t, 'lower'), sum: () => 'Changed to lowercase' },
      { id: 'q:title', label: 'Change case: Title Case', fn: (t) => changeCase(t, 'title'), sum: () => 'Changed to Title Case' },
      { id: 'q:camel', label: 'Change case: camelCase', fn: (t) => changeCase(t, 'camel'), sum: () => 'Changed to camelCase' },
      { id: 'q:snake', label: 'Change case: snake_case', fn: (t) => changeCase(t, 'snake'), sum: () => 'Changed to snake_case' },
      { id: 'q:kebab', label: 'Change case: kebab-case', fn: (t) => changeCase(t, 'kebab'), sum: () => 'Changed to kebab-case' },
    ],
    []
  );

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
            { id: 'act:new', label: 'New note', shortcut: `${mod} L`, icon: FileText, run: () => shell.newNote() },
            { id: 'act:find', label: 'Find', shortcut: `${mod} F`, run: openSearch },
            { id: 'act:replace', label: 'Replace', shortcut: `${mod} H`, run: openReplace },
            { id: 'act:download', label: 'Download', shortcut: `${mod} S`, run: download },
            { id: 'act:share', label: 'Copy share link', run: share },
            { id: 'act:open', label: 'Open file…', run: openFile },
            { id: 'act:wrap', label: 'Toggle text wrap', run: () => shell.setWrap((v) => !v) },
            { id: 'act:format', label: 'Format', run: format },
            { id: 'act:minify', label: 'Minify JSON', run: minify, disabled: !isJson },
            { id: 'act:sort', label: 'Sort JSON keys', run: sortKeys, disabled: !isJson },
            ...quickActions.map((q) => ({
              id: q.id,
              label: q.label,
              run: () => applyEditorTransform(q.fn, q.sum),
            })),
          ]
        : [];
    const themeCommands = THEMES.map((t) => ({
      id: `theme:${t.id}`,
      label: `Theme: ${t.name}`,
      keywords: 'color scheme appearance',
      run: () => shell.setThemeSettings((s) => pickTheme(s, t.id)),
    }));
    const all = [
      { id: 'act:sidebar', label: 'Toggle sidebar', shortcut: `${mod} B`, run: () => shell.setSidebarCollapsed((v) => !v) },
      { id: 'act:tasks', label: 'Toggle tasks', shortcut: `${mod} J`, keywords: 'todo checklist task list', run: () => shell.setTasksOpen((v) => !v) },
      { id: 'act:newtask', label: 'New task', keywords: 'add todo create', run: () => shell.setTasksOpen(true) },
      { id: 'act:tasksPage', label: 'Open Tasks page', keywords: 'board status comments analysis', run: () => go('tasks') },
      { id: 'act:backup', label: 'Back up data (download)', keywords: 'export save json settings', run: () => { const n = downloadBackup(); shell.showToast(`Backup downloaded (${n} item${n === 1 ? '' : 's'})`); } },
      ...editorCommands,
      ...appCommands,
      ...themeCommands,
    ];
    // Record every run so the palette can surface recently-used items first.
    return all.map((c) => ({ ...c, run: () => { shell.pushRecent(c.id); c.run(); } }));
  }, [route, shell, go, download, share, openFile, openSearch, openReplace, format, minify, sortKeys, isJson, quickActions, applyEditorTransform]);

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
      if (key === '=' || key === '+') {
        e.preventDefault();
        shell.setFontSize((f) => Math.min(28, f + 1));
        return;
      }
      if (key === '-') {
        e.preventDefault();
        shell.setFontSize((f) => Math.max(10, f - 1));
        return;
      }
      if (key === 'j') {
        e.preventDefault();
        shell.setTasksOpen((v) => !v);
        return;
      }
      if (route !== 'editor') return;
      if (key === 'f') {
        e.preventDefault();
        openSearch();
      } else if (key === 'h') {
        e.preventDefault();
        openReplace();
      } else if (key === 's') {
        e.preventDefault();
        download();
      } else if (key === 'b') {
        e.preventDefault();
        shell.setSidebarCollapsed((v) => !v);
      } else if (key === 'l') {
        e.preventDefault();
        shell.newNote();
      }
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [route, shell, download, openSearch, openReplace]);

  const editorProps = {
    title: shell.activeNote?.title ?? 'Untitled',
    onRename: (t) => shell.activeId && shell.renameNote(shell.activeId, t),
    onToggleSidebar: () => shell.setSidebarCollapsed((v) => !v),
    onToggleFind: openSearch,
    findActive: false,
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
        onOpenPalette={() => shell.setPaletteOpen(true)}
        onToggleTasks={() => shell.setTasksOpen((v) => !v)}
        tasksOpen={shell.tasksOpen}
        openTaskCount={shell.tasks.openCount}
      />

      <div className="app-body">
        <div className="app-outlet">
          <Suspense fallback={<div className="app-loading">Loading…</div>}>
            <ActiveComponent />
          </Suspense>
        </div>

        {shell.tasksOpen && (
          <TaskDrawer onClose={() => shell.setTasksOpen(false)} tasks={shell.tasks} />
        )}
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
