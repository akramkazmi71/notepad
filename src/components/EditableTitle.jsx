import { useEffect, useRef, useState } from 'react';

// Google-Docs-style inline title: shows as text, becomes an input on click.
// Commits on blur/Enter, cancels on Escape.
export default function EditableTitle({ value, onChange }) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(value);
  const inputRef = useRef(null);

  useEffect(() => {
    if (editing && inputRef.current) {
      inputRef.current.focus();
      inputRef.current.select();
    }
  }, [editing]);

  function start() {
    setDraft(value);
    setEditing(true);
  }

  function commit() {
    setEditing(false);
    const next = draft.trim();
    if (next && next !== value) onChange(next);
  }

  if (editing) {
    return (
      <input
        ref={inputRef}
        className="doc-title-input"
        value={draft}
        onChange={(e) => setDraft(e.target.value)}
        onBlur={commit}
        onKeyDown={(e) => {
          if (e.key === 'Enter') {
            e.preventDefault();
            commit();
          } else if (e.key === 'Escape') {
            e.preventDefault();
            setEditing(false);
          }
        }}
        aria-label="Document title"
      />
    );
  }

  return (
    <button type="button" className="doc-title" onClick={start} title="Rename document">
      {value || 'Untitled'}
    </button>
  );
}
