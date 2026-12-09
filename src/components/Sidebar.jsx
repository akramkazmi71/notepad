import { useState } from 'react';
import { Plus, Trash2, FileText } from 'lucide-react';

function relativeTime(ts) {
  const diff = Date.now() - ts;
  const mins = Math.round(diff / 60000);
  if (mins < 1) return 'just now';
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.round(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.round(hrs / 24);
  return `${days}d ago`;
}

export default function Sidebar({
  collapsed,
  notes,
  activeId,
  onSelect,
  onNew,
  onRename,
  onDelete,
}) {
  const [renamingId, setRenamingId] = useState(null);
  const [draft, setDraft] = useState('');

  function startRename(note) {
    setRenamingId(note.id);
    setDraft(note.title);
  }

  function commitRename() {
    if (renamingId) onRename(renamingId, draft);
    setRenamingId(null);
  }

  if (collapsed) return null;

  return (
    <aside className="sidebar" aria-label="Notes">
      <div className="sidebar-header">
        <span className="sidebar-title">Notes</span>
        <button type="button" className="icon-btn" aria-label="New note (Ctrl/Cmd+N)" title="New note (Ctrl/Cmd+N)" onClick={() => onNew()}>
          <Plus size={18} strokeWidth={1.75} aria-hidden="true" />
        </button>
      </div>
      <ul className="note-list">
        {notes.map((note) => (
          <li
            key={note.id}
            className={`note-item ${note.id === activeId ? 'active' : ''}`}
          >
            {renamingId === note.id ? (
              <input
                className="note-rename-input"
                value={draft}
                autoFocus
                onChange={(e) => setDraft(e.target.value)}
                onBlur={commitRename}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') commitRename();
                  if (e.key === 'Escape') setRenamingId(null);
                }}
                aria-label="Rename note"
              />
            ) : (
              <button
                type="button"
                className="note-select"
                onClick={() => onSelect(note.id)}
                onDoubleClick={() => startRename(note)}
              >
                <FileText size={15} strokeWidth={1.75} aria-hidden="true" className="note-icon" />
                <span className="note-meta">
                  <span className="note-title">{note.title || 'Untitled'}</span>
                  <span className="note-time">{relativeTime(note.updatedAt)}</span>
                </span>
              </button>
            )}
            <button
              type="button"
              className="icon-btn note-delete"
              aria-label={`Delete ${note.title || 'note'}`}
              title="Delete note"
              onClick={() => onDelete(note.id)}
            >
              <Trash2 size={15} strokeWidth={1.75} aria-hidden="true" />
            </button>
          </li>
        ))}
      </ul>
    </aside>
  );
}
