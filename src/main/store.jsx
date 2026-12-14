import { createContext, useContext, useRef, useState, useCallback, useEffect, useMemo } from 'react';
import { useNotes } from '../hooks/useNotes';
import { useTasks } from '../hooks/useTasks';
import { usePersistedState } from '../hooks/usePersistedState';
import { load, save } from '../lib/storage';
import { loadThemeSettings, resolveThemeId, prefersDark } from '../lib/themes/settings';
import { getTheme } from '../lib/themes/registry';
import { applyTheme } from '../lib/themes/apply';
import { cmThemeFor } from '../lib/themes/cm';

export const DEFAULT_EDITOR_PREFS = {
  fontFamily: 'jetbrains',
  lineHeight: 1.5,
  ligatures: false,
  lineNumbers: true,
  highlightActiveLine: true,
  showWhitespace: false,
  indentGuides: false,
};

const ShellContext = createContext(null);

const RECENTS_KEY = 'recentCommands';
const MAX_RECENTS = 6;

// The shared store for the whole suite. It owns:
// - the notes collection + active editor content (so it survives app switches)
// - global/editor view state (theme, wrap, font size, sidebar)
// - the cross-app bridge: pendingInput (prefill a tool) and sendToEditor
// - toast notifications and command-palette recents
export function ShellProvider({ children }) {
  const notes = useNotes();
  const tasks = useTasks();
  const [tasksOpen, setTasksOpen] = usePersistedState('tasksOpen', false);

  const [themeSettings, setThemeSettings] = usePersistedState('themeSettings', loadThemeSettings());
  const [editorPrefs, setEditorPrefs] = usePersistedState('editorPrefs', DEFAULT_EDITOR_PREFS);
  const [systemDark, setSystemDark] = useState(prefersDark);
  const [wrap, setWrap] = usePersistedState('textWrap', true);
  const [fontSize, setFontSize] = usePersistedState('fontSize', 14);
  const [sidebarCollapsed, setSidebarCollapsed] = usePersistedState('sidebarCollapsed', false);

  const activeThemeId = resolveThemeId(themeSettings, systemDark);
  const activeTheme = getTheme(activeThemeId);
  const theme = activeTheme.base; // 'light' | 'dark' alias for components
  const cmTheme = useMemo(() => cmThemeFor(activeThemeId), [activeThemeId]);

  // Transient editor UI state (kept here so the header can drive it).
  const [showFind, setShowFind] = useState(false);
  const [findReplaceMode, setFindReplaceMode] = useState(false);
  const [findSignal, setFindSignal] = useState(0);
  // Open the find widget (bumping findSignal re-focuses it if already open).
  const openFind = useCallback((replace = false) => {
    setShowFind(true);
    setFindReplaceMode(replace);
    setFindSignal((n) => n + 1);
  }, []);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [cursor, setCursor] = useState({ line: 1, col: 1 });

  // Live editor view (set while the editor app is mounted) for undoable edits.
  const editorViewRef = useRef(null);
  // Remembers cursor offset + scroll so they can be restored on app switch.
  const editorPosRef = useRef({ head: 0, scrollTop: 0 });

  // Cross-app text bridge.
  const pendingInputRef = useRef(null);

  // Toasts.
  const [toast, setToast] = useState(null);
  const toastTimer = useRef(null);
  const showToast = useCallback((message) => {
    setToast(message);
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(null), 2200);
  }, []);

  // Recently used command/app ids for the palette.
  const [recents, setRecents] = useState(() => load(RECENTS_KEY, []));
  const pushRecent = useCallback((id) => {
    setRecents((prev) => {
      const next = [id, ...prev.filter((x) => x !== id)].slice(0, MAX_RECENTS);
      save(RECENTS_KEY, next);
      return next;
    });
  }, []);

  // Apply the active theme's CSS variables + CodeMirror theme app-wide.
  useEffect(() => {
    applyTheme(activeThemeId);
  }, [activeThemeId]);

  // Follow the OS preference in System mode and switch automatically.
  useEffect(() => {
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const onChange = (e) => setSystemDark(e.matches);
    mq.addEventListener?.('change', onChange);
    return () => mq.removeEventListener?.('change', onChange);
  }, []);

  // Capture the editor's current selection (or the whole document) so a tool
  // can be pre-filled when switched to from the editor.
  const captureEditorInput = useCallback(() => {
    const view = editorViewRef.current;
    if (view) {
      const sel = view.state.selection.main;
      if (!sel.empty) return view.state.doc.sliceString(sel.from, sel.to);
      return view.state.doc.toString();
    }
    return notes.activeNote?.content ?? '';
  }, [notes]);

  const setPendingInput = useCallback((text) => {
    pendingInputRef.current = text;
  }, []);

  const consumePendingInput = useCallback(() => {
    const v = pendingInputRef.current;
    pendingInputRef.current = null;
    return v;
  }, []);

  // Apply text coming back from a tool. If the editor view is live we do a
  // single undoable transaction (replacing the selection, or the whole doc);
  // otherwise we update the persisted note so it shows up on return.
  const sendToEditor = useCallback(
    (text, mode = 'replaceDoc') => {
      const view = editorViewRef.current;
      if (view) {
        const sel = view.state.selection.main;
        if (mode === 'insert') {
          view.dispatch(view.state.replaceSelection(text));
        } else if (mode === 'replaceSelection' && !sel.empty) {
          view.dispatch({
            changes: { from: sel.from, to: sel.to, insert: text },
            selection: { anchor: sel.from + text.length },
          });
        } else {
          view.dispatch({
            changes: { from: 0, to: view.state.doc.length, insert: text },
          });
        }
        view.focus();
      } else if (notes.activeNote) {
        notes.updateContent(text);
      }
    },
    [notes]
  );

  const value = {
    ...notes,
    theme,
    themeSettings,
    setThemeSettings,
    activeThemeId,
    activeTheme,
    cmTheme,
    editorPrefs,
    setEditorPrefs,
    wrap,
    setWrap,
    fontSize,
    setFontSize,
    sidebarCollapsed,
    setSidebarCollapsed,
    tasks,
    tasksOpen,
    setTasksOpen,
    showFind,
    setShowFind,
    findReplaceMode,
    findSignal,
    openFind,
    previewOpen,
    setPreviewOpen,
    paletteOpen,
    setPaletteOpen,
    cursor,
    setCursor,
    editorViewRef,
    editorPosRef,
    toast,
    showToast,
    recents,
    pushRecent,
    captureEditorInput,
    setPendingInput,
    consumePendingInput,
    sendToEditor,
  };

  return <ShellContext.Provider value={value}>{children}</ShellContext.Provider>;
}

export function useShell() {
  const ctx = useContext(ShellContext);
  if (!ctx) throw new Error('useShell must be used within ShellProvider');
  return ctx;
}
