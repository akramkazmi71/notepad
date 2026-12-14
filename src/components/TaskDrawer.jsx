import { useCallback, useEffect, useRef, useState } from 'react';
import { X, Plus, Trash2, Flag, ChevronRight, ChevronDown, Maximize2 } from 'lucide-react';
import IconButton from './IconButton';
import { usePersistedState } from '../hooks/usePersistedState';

const MIN_WIDTH = 260;
const MAX_WIDTH = 640;
const DEFAULT_WIDTH = 320;

function clampWidth(w) {
  const cap = Math.min(MAX_WIDTH, Math.round(window.innerWidth * 0.9));
  return Math.max(MIN_WIDTH, Math.min(cap, w));
}

// Human labels + the cycle hint for a task's priority flag.
const PRIORITY_LABEL = {
  low: 'Low priority',
  normal: 'Normal priority',
  high: 'High priority',
};

// A single main task row with a collapsible checklist of subtasks beneath it.
function TaskItem({ task, toggleTask, removeTask, cyclePriority, addSubtask, toggleSubtask, removeSubtask }) {
  const subs = task.subtasks || [];
  const doneSubs = subs.filter((s) => s.done).length;
  const [expanded, setExpanded] = useState(false);
  const [draft, setDraft] = useState('');
  const subInputRef = useRef(null);

  function addSub(e) {
    e.preventDefault();
    if (!draft.trim()) return;
    addSubtask(task.id, draft);
    setDraft('');
    subInputRef.current?.focus();
  }

  const Chevron = expanded ? ChevronDown : ChevronRight;

  return (
    <li className={`task-item ${task.done ? 'done' : ''}`}>
      <div className="task-row">
        <button
          type="button"
          className="task-expand"
          onClick={() => setExpanded((v) => !v)}
          aria-expanded={expanded}
          aria-label={expanded ? 'Hide subtasks' : 'Show subtasks'}
        >
          <Chevron size={14} strokeWidth={1.75} aria-hidden="true" />
        </button>
        <label className="task-check">
          <input
            type="checkbox"
            checked={task.done}
            onChange={() => toggleTask(task.id)}
            aria-label={task.done ? 'Mark as not done' : 'Mark as done'}
          />
          <span className="task-text">{task.text}</span>
        </label>
        {subs.length > 0 && (
          <span
            className="task-subcount"
            title={`${doneSubs} of ${subs.length} subtasks done`}
          >
            {doneSubs}/{subs.length}
          </span>
        )}
        <button
          type="button"
          className={`task-flag prio-${task.priority}`}
          onClick={() => cyclePriority(task.id)}
          title={`${PRIORITY_LABEL[task.priority]} (click to change)`}
          aria-label={`${PRIORITY_LABEL[task.priority]} — click to change`}
        >
          <Flag size={14} strokeWidth={1.75} aria-hidden="true" />
        </button>
        <IconButton
          icon={Trash2}
          label="Delete task"
          onClick={() => removeTask(task.id)}
          className="task-del icon-btn-sm"
          size={15}
        />
      </div>

      {expanded && (
        <div className="task-subs">
          <ul className="task-sublist">
            {subs.map((s) => (
              <li key={s.id} className={`task-sub ${s.done ? 'done' : ''}`}>
                <label className="task-sub-check">
                  <input
                    type="checkbox"
                    checked={s.done}
                    onChange={() => toggleSubtask(task.id, s.id)}
                    aria-label={s.done ? 'Mark subtask as not done' : 'Mark subtask as done'}
                  />
                  <span className="task-sub-text">{s.text}</span>
                </label>
                <IconButton
                  icon={Trash2}
                  label="Delete subtask"
                  onClick={() => removeSubtask(task.id, s.id)}
                  className="task-sub-del icon-btn-sm"
                  size={13}
                />
              </li>
            ))}
          </ul>
          <form className="task-sub-add" onSubmit={addSub}>
            <input
              ref={subInputRef}
              type="text"
              className="task-sub-input"
              placeholder="Add a subtask…"
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              aria-label="Subtask text"
            />
            <IconButton icon={Plus} label="Add subtask" onClick={addSub} className="icon-btn-sm" size={14} />
          </form>
        </div>
      )}
    </li>
  );
}

// A docked right-side task panel, available on every app in the suite. Like the
// notes sidebar, it occupies layout space and resizes the content next to it
// (rather than floating over it). Add a task, check it off (strike-through),
// flag a priority, or delete it. Only mounted while open.
export default function TaskDrawer({ onClose, tasks }) {
  const {
    tasks: items,
    openCount,
    doneCount,
    addTask,
    toggleTask,
    removeTask,
    cyclePriority,
    clearCompleted,
    addSubtask,
    toggleSubtask,
    removeSubtask,
  } = tasks;

  const [draft, setDraft] = useState('');
  const [priority, setPriority] = useState('normal');
  const [width, setWidth] = usePersistedState('tasksWidth', DEFAULT_WIDTH);
  const [resizing, setResizing] = useState(false);
  const inputRef = useRef(null);
  const panelRef = useRef(null);

  // Drag the left edge to resize. Width is measured from the right edge of the
  // viewport, clamped, and persisted so it survives reloads.
  const startResize = useCallback(
    (e) => {
      e.preventDefault();
      setResizing(true);
      const prevUserSelect = document.body.style.userSelect;
      document.body.style.userSelect = 'none';
      const onMove = (ev) => setWidth(clampWidth(window.innerWidth - ev.clientX));
      const onUp = () => {
        setResizing(false);
        document.body.style.userSelect = prevUserSelect;
        window.removeEventListener('pointermove', onMove);
        window.removeEventListener('pointerup', onUp);
      };
      window.addEventListener('pointermove', onMove);
      window.addEventListener('pointerup', onUp);
    },
    [setWidth]
  );

  // Keyboard resize for accessibility (arrow keys on the focused handle).
  const keyResize = useCallback(
    (e) => {
      if (e.key === 'ArrowLeft') setWidth((w) => clampWidth(w + 16));
      else if (e.key === 'ArrowRight') setWidth((w) => clampWidth(w - 16));
    },
    [setWidth]
  );

  // Close on Escape. Note: we deliberately do NOT steal focus when the drawer
  // opens — it's a docked side panel, so the editor keeps the cursor and you can
  // still select/copy text from it while the panel is open. Click the input to
  // add a task.
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  function submit(e) {
    e.preventDefault();
    if (!draft.trim()) return;
    addTask(draft, priority);
    setDraft('');
    inputRef.current?.focus();
  }

  return (
    <aside
      ref={panelRef}
      className={`task-drawer ${resizing ? 'resizing' : ''}`.trim()}
      style={{ width: `${width}px` }}
      aria-label="Tasks"
    >
      <div
        className="task-resizer"
        role="separator"
        aria-orientation="vertical"
        aria-label="Resize tasks panel"
        tabIndex={0}
        onPointerDown={startResize}
        onKeyDown={keyResize}
      />
      <div className="task-drawer-header">
        <span className="sidebar-title">Tasks</span>
        <div className="task-drawer-actions">
          <IconButton
            icon={Maximize2}
            label="Open Tasks page"
            onClick={() => {
              window.location.hash = '/tasks';
              onClose();
            }}
          />
          <IconButton icon={X} label="Close tasks (Esc)" onClick={onClose} />
        </div>
      </div>

      <form className="task-add" onSubmit={submit}>
        <button
          type="button"
          className={`task-flag prio-${priority}`}
          onClick={() => setPriority((p) => (p === 'high' ? 'low' : p === 'low' ? 'normal' : 'high'))}
          title={`${PRIORITY_LABEL[priority]} (click to change)`}
          aria-label={`New task priority: ${PRIORITY_LABEL[priority]}`}
        >
          <Flag size={15} strokeWidth={1.75} aria-hidden="true" />
        </button>
        <input
          ref={inputRef}
          type="text"
          className="task-input"
          placeholder="Add a task…"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
        />
        <IconButton icon={Plus} label="Add task" onClick={submit} className="task-add-btn" />
      </form>

      <ul className="task-list">
        {items.length === 0 && <li className="task-empty">No tasks yet. Add one above.</li>}
        {items.map((t) => (
          <TaskItem
            key={t.id}
            task={t}
            toggleTask={toggleTask}
            removeTask={removeTask}
            cyclePriority={cyclePriority}
            addSubtask={addSubtask}
            toggleSubtask={toggleSubtask}
            removeSubtask={removeSubtask}
          />
        ))}
      </ul>

      <div className="task-drawer-footer">
        <span className="task-count">
          {openCount} open{doneCount > 0 ? ` · ${doneCount} done` : ''}
        </span>
        {doneCount > 0 && (
          <button type="button" className="btn btn-secondary btn-sm" onClick={clearCompleted}>
            Clear completed
          </button>
        )}
      </div>
    </aside>
  );
}
