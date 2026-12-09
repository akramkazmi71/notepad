import { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { load, save } from '../lib/storage';

const NOTES_KEY = 'notes';
const ACTIVE_KEY = 'activeId';
const SAVE_DEBOUNCE_MS = 500;

function uid() {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) return crypto.randomUUID();
  return `n_${Date.now()}_${Math.floor(Math.random() * 1e6)}`;
}

export function createNote(partial = {}) {
  const now = Date.now();
  return {
    id: uid(),
    title: 'Untitled',
    content: '',
    lang: 'auto',
    createdAt: now,
    updatedAt: now,
    ...partial,
  };
}

function loadInitialNotes() {
  const stored = load(NOTES_KEY, null);
  if (Array.isArray(stored) && stored.length) return stored;
  return [createNote()];
}

// Owns the notes collection, the active selection, debounced persistence, and
// a derived save status ("saved" | "saving") for the status bar.
export function useNotes() {
  const [notes, setNotes] = useState(loadInitialNotes);
  const [activeId, setActiveId] = useState(() => load(ACTIVE_KEY, null));
  const [saveStatus, setSaveStatus] = useState('saved');

  const saveTimer = useRef(null);
  const didMount = useRef(false);

  // Keep activeId pointing at a real note.
  useEffect(() => {
    if (!notes.find((n) => n.id === activeId)) {
      setActiveId(notes[0]?.id ?? null);
    }
  }, [notes, activeId]);

  // Debounced persistence of the notes array. Skip the very first run so we
  // don't flash "Saving…" or rewrite storage on load.
  useEffect(() => {
    if (!didMount.current) {
      didMount.current = true;
      return;
    }
    setSaveStatus('saving');
    if (saveTimer.current) clearTimeout(saveTimer.current);
    saveTimer.current = setTimeout(() => {
      save(NOTES_KEY, notes);
      setSaveStatus('saved');
    }, SAVE_DEBOUNCE_MS);
    return () => clearTimeout(saveTimer.current);
  }, [notes]);

  useEffect(() => {
    if (activeId) save(ACTIVE_KEY, activeId);
  }, [activeId]);

  const activeNote = useMemo(
    () => notes.find((n) => n.id === activeId) ?? notes[0],
    [notes, activeId]
  );

  const patchNote = useCallback((id, patch) => {
    setNotes((prev) =>
      prev.map((n) => (n.id === id ? { ...n, ...patch, updatedAt: Date.now() } : n))
    );
  }, []);

  const updateContent = useCallback(
    (content) => {
      if (!activeNote) return;
      patchNote(activeNote.id, { content });
    },
    [activeNote, patchNote]
  );

  const renameNote = useCallback(
    (id, title) => patchNote(id, { title: title.trim() || 'Untitled' }),
    [patchNote]
  );

  const setNoteLang = useCallback((id, lang) => patchNote(id, { lang }), [patchNote]);

  const newNote = useCallback((partial = {}) => {
    const note = createNote(partial);
    setNotes((prev) => [note, ...prev]);
    setActiveId(note.id);
    return note.id;
  }, []);

  const deleteNote = useCallback(
    (id) => {
      setNotes((prev) => {
        const next = prev.filter((n) => n.id !== id);
        return next.length ? next : [createNote()];
      });
      setActiveId((curr) => {
        if (curr !== id) return curr;
        const remaining = notes.filter((n) => n.id !== id);
        return remaining[0]?.id ?? null;
      });
    },
    [notes]
  );

  return {
    notes,
    activeNote,
    activeId: activeNote?.id ?? null,
    saveStatus,
    setActiveId,
    updateContent,
    renameNote,
    setNoteLang,
    newNote,
    deleteNote,
  };
}
