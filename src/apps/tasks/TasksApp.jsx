import { useEffect, useMemo, useState } from 'react';
import {
  ClipboardList,
  Plus,
  Trash2,
  Flag,
  MessageSquare,
  CheckSquare,
  Ticket,
  ExternalLink,
  FileText,
  Download,
  Copy,
  X,
  ArrowUp,
  ArrowDown,
  GripVertical,
} from 'lucide-react';
import { useShell } from '../../main/store';
import { usePersistedState } from '../../hooks/usePersistedState';
import { STATUSES, statusMeta, taskStatus } from '../../lib/taskStatuses';
import { jiraUrl, jiraLabel } from '../../lib/jira';
import { buildWeeklyReport } from '../../lib/taskReport';
import './TasksApp.css';

const RANGE_OPTIONS = [
  { id: 'day', label: 'Daily' },
  { id: '7', label: 'Last 7 days' },
  { id: '14', label: 'Last 14 days' },
  { id: '30', label: 'Last 30 days' },
  { id: 'month', label: 'This month' },
  { id: 'custom', label: 'Custom range' },
];

function isoDay(d) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

const PRIORITY_LABEL = { low: 'Low', normal: 'Normal', high: 'High' };
const PRIORITY_COLOR = {
  low: 'var(--text-muted)',
  normal: 'var(--accent-primary)',
  high: 'var(--danger)',
};

function todayStr() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function fmtWhen(ts) {
  return new Date(ts).toLocaleString(undefined, {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}

function StatusBadge({ status }) {
  const m = statusMeta(status);
  return (
    <span className="tk-badge" style={{ background: `${m.color}22`, borderColor: `${m.color}66` }}>
      <span className="tk-dot" style={{ background: m.color }} />
      {m.label}
    </span>
  );
}

function sameTaskGroup(a, b, groupBy) {
  return groupBy === 'priority'
    ? a.priority === b.priority && a.done === b.done
    : taskStatus(a) === taskStatus(b);
}

export default function TasksApp() {
  const t = useShell().tasks;
  const {
    tasks,
    addTask,
    removeTask,
    moveTask,
    reorderTask,
    toggleTask,
    cyclePriority,
    setText,
    setStatus,
    setDescription,
    setDueDate,
    setJira,
    addComment,
    removeComment,
    addSubtask,
    toggleSubtask,
    removeSubtask,
  } = t;

  const [jiraBase] = usePersistedState('jiraBaseUrl', '');
  const [jiraTicketPath] = usePersistedState('jiraTicketPath', 'browse/{ticket}');
  const [selectedId, setSelectedId] = useState(null);
  const [draggedTaskId, setDraggedTaskId] = useState(null);
  const [dropTarget, setDropTarget] = useState(null);
  const [orderBy, setOrderBy] = useState('priority');
  const [filter, setFilter] = useState('all');
  const [query, setQuery] = useState('');
  const [comment, setComment] = useState('');
  const [subDraft, setSubDraft] = useState('');

  // New-task modal.
  const [addOpen, setAddOpen] = useState(false);
  const blankNew = { text: '', priority: 'normal', status: 'todo', dueDate: '', jira: '', description: '' };
  const [nt, setNt] = useState(blankNew);

  // Weekly-update export modal. (Declared before the Escape effect below, which
  // references exportOpen in its dependency array.)
  const [exportOpen, setExportOpen] = useState(false);

  // Close either modal on Escape.
  useEffect(() => {
    if (!addOpen && !exportOpen) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape') {
        setAddOpen(false);
        setExportOpen(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [addOpen, exportOpen]);

  // Weekly-update export.
  const [preset, setPreset] = useState('day');
  const [cFrom, setCFrom] = useState(() => isoDay(new Date(Date.now() - 7 * 86400000)));
  const [cTo, setCTo] = useState(() => isoDay(new Date()));
  const [dailyDate, setDailyDate] = useState(() => todayStr());
  const [copied, setCopied] = useState(false);

  const range = useMemo(() => {
    const now = Date.now();
    if (preset === 'day') {
      const selected = dailyDate ? new Date(`${dailyDate}T00:00:00`) : new Date();
      const from = selected.getTime();
      const to = new Date(selected.getFullYear(), selected.getMonth(), selected.getDate() + 1).getTime() - 1;
      return { from, to };
    }
    if (preset === 'custom') {
      const from = cFrom ? new Date(`${cFrom}T00:00:00`).getTime() : 0;
      const to = cTo ? new Date(`${cTo}T23:59:59`).getTime() : now;
      return { from, to };
    }
    if (preset === 'month') {
      const d = new Date();
      return { from: new Date(d.getFullYear(), d.getMonth(), 1).getTime(), to: now };
    }
    return { from: now - Number(preset) * 86400000, to: now };
  }, [preset, cFrom, cTo, dailyDate]);

  const report = useMemo(
    () => buildWeeklyReport(tasks, {
      ...range,
      jiraBase,
      jiraTicketPath,
      title: preset === 'day' ? 'Daily Update' : 'Weekly Update',
    }),
    [tasks, range, jiraBase, jiraTicketPath, preset]
  );

  function copyReport() {
    navigator.clipboard
      ?.writeText(report)
      .then(() => {
        setCopied(true);
        setTimeout(() => setCopied(false), 1500);
      })
      .catch(() => {});
  }

  function downloadReport() {
    const blob = new Blob([report], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${preset === 'day' ? 'daily' : 'weekly'}-update-${preset === 'day' ? dailyDate : isoDay(new Date())}.md`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }

  const selected = tasks.find((x) => x.id === selectedId) || null;
  const today = todayStr();

  const orderedTasks = useMemo(() => {
    if (orderBy === 'priority') return tasks;
    if (orderBy === 'updated') {
      return [...tasks].sort(
        (a, b) => (b.updatedAt ?? b.createdAt ?? 0) - (a.updatedAt ?? a.createdAt ?? 0)
      );
    }
    const position = new Map(tasks.map((task, index) => [task.id, index]));
    const statusOrder = Object.fromEntries(STATUSES.map((status, index) => [status.id, index]));
    return [...tasks].sort((a, b) => {
      const statusDiff = statusOrder[taskStatus(a)] - statusOrder[taskStatus(b)];
      if (statusDiff) return statusDiff;
      const aOrder = a.statusOrder;
      const bOrder = b.statusOrder;
      if (Number.isFinite(aOrder) && Number.isFinite(bOrder) && aOrder !== bOrder) return aOrder - bOrder;
      if (Number.isFinite(aOrder) !== Number.isFinite(bOrder)) return Number.isFinite(aOrder) ? 1 : -1;
      return position.get(a.id) - position.get(b.id);
    });
  }, [tasks, orderBy]);

  const moveBounds = useMemo(() => {
    if (orderBy === 'updated') return new Map();
    const groups = new Map();
    for (const task of orderedTasks) {
      const groupKey = orderBy === 'priority'
        ? `${task.done}:${task.priority}`
        : taskStatus(task);
      const group = groups.get(groupKey) || [];
      group.push(task.id);
      groups.set(groupKey, group);
    }
    const bounds = new Map();
    for (const ids of groups.values()) {
      ids.forEach((id, index) => bounds.set(id, { canMoveUp: index > 0, canMoveDown: index < ids.length - 1 }));
    }
    return bounds;
  }, [orderedTasks, orderBy]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return orderedTasks.filter((x) => {
      if (filter !== 'all' && taskStatus(x) !== filter) return false;
      if (q && !x.text.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [orderedTasks, filter, query]);

  const stats = useMemo(() => {
    const total = tasks.length;
    let done = 0;
    let overdue = 0;
    const byStatus = Object.fromEntries(STATUSES.map((s) => [s.id, 0]));
    for (const x of tasks) {
      const st = taskStatus(x);
      byStatus[st] += 1;
      if (st === 'done') done += 1;
      if (x.dueDate && st !== 'done' && st !== 'cancelled' && x.dueDate < today) overdue += 1;
    }
    return { total, done, pct: total ? Math.round((done / total) * 100) : 0, overdue, byStatus };
  }, [tasks, today]);

  function openAdd() {
    setNt(blankNew);
    setAddOpen(true);
  }

  function createTask(e) {
    e.preventDefault();
    if (!nt.text.trim()) return;
    addTask(nt.text, {
      priority: nt.priority,
      status: nt.status,
      dueDate: nt.dueDate,
      jira: nt.jira,
      description: nt.description,
    });
    setNt(blankNew);
    setAddOpen(false);
  }

  function submitComment(e) {
    e.preventDefault();
    if (!comment.trim() || !selected) return;
    addComment(selected.id, comment);
    setComment('');
  }

  function submitSub(e) {
    e.preventDefault();
    if (!subDraft.trim() || !selected) return;
    addSubtask(selected.id, subDraft);
    setSubDraft('');
  }

  const subs = selected?.subtasks || [];
  const comments = selected?.comments || [];

  return (
    <div className="tool-app">
      <div className="tk-root">
        {/* ---- Top: title + quick add + analysis ---- */}
        <header className="tk-top">
          <h2 className="tk-title">
            <ClipboardList size={18} aria-hidden="true" /> Tasks
          </h2>
          <div className="tk-top-actions">
            <button type="button" className="btn btn-primary btn-sm" onClick={openAdd}>
              <Plus size={15} aria-hidden="true" /> Add task
            </button>
            <button type="button" className="btn btn-secondary btn-sm" onClick={() => setExportOpen(true)}>
              <FileText size={15} aria-hidden="true" /> Updates
            </button>
          </div>
        </header>

        <section className="tk-stats" aria-label="Analysis">
          <div className="tk-stat">
            <span className="tk-stat-num">{stats.total}</span>
            <span className="tk-stat-label">Total</span>
          </div>
          <div className="tk-stat">
            <span className="tk-stat-num">{stats.done}</span>
            <span className="tk-stat-label">Done</span>
          </div>
          <div className="tk-stat">
            <span className="tk-stat-num">{stats.pct}%</span>
            <span className="tk-stat-label">Complete</span>
          </div>
          <div className={`tk-stat ${stats.overdue ? 'tk-stat-warn' : ''}`}>
            <span className="tk-stat-num">{stats.overdue}</span>
            <span className="tk-stat-label">Overdue</span>
          </div>
          <div className="tk-progress" aria-hidden="true">
            <div className="tk-progress-bar" style={{ width: `${stats.pct}%` }} />
          </div>
        </section>

        {/* ---- Status filter chips ---- */}
        <div className="tk-chips" role="tablist" aria-label="Filter by status">
          <button
            type="button"
            className={`tk-chip ${filter === 'all' ? 'tk-chip-on' : ''}`}
            onClick={() => setFilter('all')}
          >
            All <span className="tk-chip-count">{stats.total}</span>
          </button>
          {STATUSES.filter((s) => stats.byStatus[s.id] > 0).map((s) => (
            <button
              key={s.id}
              type="button"
              className={`tk-chip ${filter === s.id ? 'tk-chip-on' : ''}`}
              onClick={() => setFilter(filter === s.id ? 'all' : s.id)}
              style={filter === s.id ? { borderColor: s.color } : undefined}
            >
              <span className="tk-dot" style={{ background: s.color }} />
              {s.label} <span className="tk-chip-count">{stats.byStatus[s.id]}</span>
            </button>
          ))}
        </div>

        {/* ---- Body: list + detail ---- */}
        <div className="tk-body">
          <div className="tk-list-panel">
            <div className="tk-list-tools">
              <input
                type="search"
                className="tk-input tk-search"
                placeholder="Search tasks…"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                aria-label="Search tasks"
              />
              <label className="tk-order-control">
                <span>Sort</span>
                <select
                  className="tk-input"
                  value={orderBy}
                  onChange={(e) => setOrderBy(e.target.value)}
                  aria-label="Sort tasks by"
                >
                  <option value="priority">Priority</option>
                  <option value="status">Status</option>
                  <option value="updated">Recently updated</option>
                </select>
              </label>
            </div>
            <ul className="tk-list">
              {filtered.length === 0 && <li className="tk-empty">No tasks here.</li>}
              {filtered.map((x) => {
                const st = taskStatus(x);
                const m = statusMeta(st);
                const open = (x.subtasks || []).length;
                const openDone = (x.subtasks || []).filter((s) => s.done).length;
                const overdue = x.dueDate && st !== 'done' && st !== 'cancelled' && x.dueDate < today;
                const bounds = moveBounds.get(x.id) || { canMoveUp: false, canMoveDown: false };
                return (
                  <li
                    key={x.id}
                    className={`tk-item ${x.id === selectedId ? 'tk-item-on' : ''} ${x.done ? 'tk-item-done' : ''} ${x.id === draggedTaskId ? 'tk-item-dragging' : ''} ${dropTarget?.id === x.id ? `tk-item-drop-${dropTarget.position}` : ''}`}
                    onDragOver={(e) => {
                      const dragged = tasks.find((task) => task.id === draggedTaskId);
                      if (orderBy === 'updated' || !dragged || dragged.id === x.id || !sameTaskGroup(dragged, x, orderBy)) return;
                      e.preventDefault();
                      if (e.dataTransfer) e.dataTransfer.dropEffect = 'move';
                      const rect = e.currentTarget.getBoundingClientRect();
                      setDropTarget({ id: x.id, position: e.clientY > rect.top + rect.height / 2 ? 'after' : 'before' });
                    }}
                    onDrop={(e) => {
                      e.preventDefault();
                      const draggedId = e.dataTransfer?.getData('text/plain') || draggedTaskId;
                      if (orderBy !== 'updated' && draggedId && draggedId !== x.id) {
                        const rect = e.currentTarget.getBoundingClientRect();
                        const position = e.clientY > rect.top + rect.height / 2 ? 'after' : 'before';
                        reorderTask(draggedId, x.id, orderBy, position);
                      }
                      setDraggedTaskId(null);
                      setDropTarget(null);
                    }}
                  >
                    <span className="tk-item-bar" style={{ background: m.color }} />
                    <button type="button" className="tk-item-select" onClick={() => setSelectedId(x.id)}>
                      <span className="tk-item-main">
                        <span className="tk-item-text">{x.text}</span>
                        <span className="tk-item-meta">
                          <StatusBadge status={st} />
                          {open > 0 && (
                            <span className="tk-mini">
                              <CheckSquare size={12} aria-hidden="true" /> {openDone}/{open}
                            </span>
                          )}
                          {(x.comments || []).length > 0 && (
                            <span className="tk-mini">
                              <MessageSquare size={12} aria-hidden="true" /> {x.comments.length}
                            </span>
                          )}
                          {x.dueDate && (
                            <span className={`tk-mini ${overdue ? 'tk-mini-warn' : ''}`}>{x.dueDate}</span>
                          )}
                          {x.jira && (
                            <span className="tk-mini">
                              <Ticket size={12} aria-hidden="true" /> {jiraLabel(x.jira)}
                            </span>
                          )}
                        </span>
                      </span>
                      <Flag
                        size={14}
                        aria-hidden="true"
                        style={{ color: PRIORITY_COLOR[x.priority] || 'var(--text-muted)', flexShrink: 0 }}
                      />
                    </button>
                    <div className="tk-item-actions">
                      <button
                        type="button"
                        className="icon-btn icon-btn-sm tk-item-drag"
                        draggable={orderBy !== 'updated'}
                        onDragStart={(e) => {
                          e.dataTransfer.effectAllowed = 'move';
                          e.dataTransfer.setData('text/plain', x.id);
                          setDraggedTaskId(x.id);
                        }}
                        onDragEnd={() => {
                          setDraggedTaskId(null);
                          setDropTarget(null);
                        }}
                        aria-label={orderBy === 'updated' ? 'Reordering is unavailable while sorting by recent updates' : `Drag ${x.text} to reorder within ${orderBy}`}
                        title={orderBy === 'updated' ? 'Reordering is unavailable while sorting by recent updates' : `Drag to reorder within ${orderBy}`}
                      >
                        <GripVertical size={14} aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        className="icon-btn icon-btn-sm tk-item-move"
                        onClick={() => moveTask(x.id, -1, orderBy)}
                        disabled={orderBy === 'updated' || !bounds.canMoveUp}
                        aria-label={`Move ${x.text} up within its ${orderBy} group`}
                        title={`Move up within ${orderBy}`}
                      >
                        <ArrowUp size={14} aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        className="icon-btn icon-btn-sm tk-item-move"
                        onClick={() => moveTask(x.id, 1, orderBy)}
                        disabled={orderBy === 'updated' || !bounds.canMoveDown}
                        aria-label={`Move ${x.text} down within its ${orderBy} group`}
                        title={`Move down within ${orderBy}`}
                      >
                        <ArrowDown size={14} aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        className="icon-btn icon-btn-sm tk-item-del"
                        onClick={() => {
                          removeTask(x.id);
                          if (selectedId === x.id) setSelectedId(null);
                        }}
                        aria-label={`Delete task: ${x.text}`}
                        title="Delete task"
                      >
                        <Trash2 size={14} aria-hidden="true" />
                      </button>
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>

          {/* ---- Detail ---- */}
          <div className="tk-detail">
            {!selected ? (
              <div className="tk-detail-empty">Select a task to see details, status, and comments.</div>
            ) : (
              <div className="tk-detail-inner" key={selected.id}>
                <div className="tk-detail-head">
                  <label className="tk-check">
                    <input
                      type="checkbox"
                      checked={selected.done}
                      onChange={() => toggleTask(selected.id)}
                      aria-label={selected.done ? 'Mark not done' : 'Mark done'}
                    />
                  </label>
                  <input
                    className="tk-title-input"
                    defaultValue={selected.text}
                    onBlur={(e) => setText(selected.id, e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') e.currentTarget.blur();
                    }}
                    aria-label="Task title"
                  />
                  <button
                    type="button"
                    className="icon-btn icon-btn-sm tk-del"
                    onClick={() => {
                      removeTask(selected.id);
                      setSelectedId(null);
                    }}
                    aria-label="Delete task"
                  >
                    <Trash2 size={15} aria-hidden="true" />
                  </button>
                </div>

                <div className="tk-fields">
                  <label className="tk-field">
                    <span className="tk-field-label">Status</span>
                    <select
                      className="tk-input"
                      value={taskStatus(selected)}
                      onChange={(e) => setStatus(selected.id, e.target.value)}
                    >
                      {STATUSES.map((s) => (
                        <option key={s.id} value={s.id}>
                          {s.label}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label className="tk-field">
                    <span className="tk-field-label">Priority</span>
                    <button
                      type="button"
                      className="tk-input tk-priority"
                      onClick={() => cyclePriority(selected.id)}
                      style={{ color: PRIORITY_COLOR[selected.priority] }}
                    >
                      <Flag size={14} aria-hidden="true" /> {PRIORITY_LABEL[selected.priority]}
                    </button>
                  </label>
                  <label className="tk-field">
                    <span className="tk-field-label">Due date</span>
                    <input
                      type="date"
                      className="tk-input"
                      value={selected.dueDate || ''}
                      onChange={(e) => setDueDate(selected.id, e.target.value)}
                    />
                  </label>
                </div>

                <div className="tk-section">
                  <span className="tk-field-label">
                    <Ticket size={13} aria-hidden="true" /> Jira ticket
                  </span>
                  <div className="tk-jira">
                    <input
                      type="text"
                      className="tk-input"
                      placeholder="PROJ-123 or paste a ticket URL"
                      value={selected.jira || ''}
                      onChange={(e) => setJira(selected.id, e.target.value)}
                      aria-label="Jira ticket key or URL"
                    />
                    {jiraUrl(selected.jira, jiraBase, jiraTicketPath) ? (
                      <a
                        className="btn btn-secondary btn-sm tk-jira-open"
                        href={jiraUrl(selected.jira, jiraBase, jiraTicketPath)}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        <ExternalLink size={14} aria-hidden="true" /> Open
                      </a>
                    ) : (
                      selected.jira?.trim() && (
                        <span className="tk-jira-hint">Set your Jira URL in Settings to link.</span>
                      )
                    )}
                  </div>
                </div>

                <div className="tk-section">
                  <span className="tk-field-label">Details / analysis</span>
                  <textarea
                    className="tk-textarea"
                    defaultValue={selected.description || ''}
                    placeholder="Notes, analysis, links, context…"
                    onBlur={(e) => setDescription(selected.id, e.target.value)}
                    aria-label="Task details"
                  />
                </div>

                <div className="tk-section">
                  <span className="tk-field-label">
                    Subtasks{subs.length > 0 ? ` (${subs.filter((s) => s.done).length}/${subs.length})` : ''}
                  </span>
                  <ul className="tk-sublist">
                    {subs.map((s) => (
                      <li key={s.id} className={`tk-sub ${s.done ? 'tk-sub-done' : ''}`}>
                        <label className="tk-sub-check">
                          <input
                            type="checkbox"
                            checked={s.done}
                            onChange={() => toggleSubtask(selected.id, s.id)}
                            aria-label={s.done ? 'Mark subtask not done' : 'Mark subtask done'}
                          />
                          <span>{s.text}</span>
                        </label>
                        <button
                          type="button"
                          className="icon-btn icon-btn-sm"
                          onClick={() => removeSubtask(selected.id, s.id)}
                          aria-label="Delete subtask"
                        >
                          <Trash2 size={13} aria-hidden="true" />
                        </button>
                      </li>
                    ))}
                  </ul>
                  <form className="tk-sub-add" onSubmit={submitSub}>
                    <input
                      type="text"
                      className="tk-input"
                      placeholder="Add a subtask…"
                      value={subDraft}
                      onChange={(e) => setSubDraft(e.target.value)}
                      aria-label="New subtask"
                    />
                    <button type="submit" className="btn btn-secondary btn-sm" disabled={!subDraft.trim()}>
                      <Plus size={14} aria-hidden="true" />
                    </button>
                  </form>
                </div>

                <div className="tk-section">
                  <span className="tk-field-label">
                    <MessageSquare size={13} aria-hidden="true" /> Comments
                  </span>
                  <ul className="tk-comments">
                    {comments.length === 0 && <li className="tk-empty">No comments yet.</li>}
                    {comments.map((c) => (
                      <li key={c.id} className="tk-comment">
                        <div className="tk-comment-body">
                          <p className="tk-comment-text">{c.text}</p>
                          <span className="tk-comment-when">{fmtWhen(c.createdAt)}</span>
                        </div>
                        <button
                          type="button"
                          className="icon-btn icon-btn-sm"
                          onClick={() => removeComment(selected.id, c.id)}
                          aria-label="Delete comment"
                        >
                          <Trash2 size={13} aria-hidden="true" />
                        </button>
                      </li>
                    ))}
                  </ul>
                  <form className="tk-comment-add" onSubmit={submitComment}>
                    <input
                      type="text"
                      className="tk-input"
                      placeholder="Add a comment…"
                      value={comment}
                      onChange={(e) => setComment(e.target.value)}
                      aria-label="New comment"
                    />
                    <button type="submit" className="btn btn-primary btn-sm" disabled={!comment.trim()}>
                      Post
                    </button>
                  </form>
                </div>

                <p className="tk-created">Created {fmtWhen(selected.createdAt)}</p>
              </div>
            )}
          </div>
        </div>

        {addOpen && (
          <div
            className="tk-modal-overlay"
            role="dialog"
            aria-modal="true"
            aria-label="New task"
            onClick={(e) => {
              if (e.target === e.currentTarget) setAddOpen(false);
            }}
          >
            <form className="tk-modal" onSubmit={createTask}>
              <div className="tk-modal-head">
                <h3 className="tk-modal-title">
                  <Plus size={16} aria-hidden="true" /> New task
                </h3>
                <button
                  type="button"
                  className="icon-btn icon-btn-sm"
                  onClick={() => setAddOpen(false)}
                  aria-label="Close"
                >
                  <X size={16} aria-hidden="true" />
                </button>
              </div>

              <div className="tk-add-body">
                <label className="tk-field">
                  <span className="tk-field-label">Title</span>
                  {/* eslint-disable-next-line jsx-a11y/no-autofocus */}
                  <input
                    type="text"
                    className="tk-input"
                    placeholder="What needs doing?"
                    value={nt.text}
                    onChange={(e) => setNt((v) => ({ ...v, text: e.target.value }))}
                    autoFocus
                    aria-label="Task title"
                  />
                </label>

                <div className="tk-add-grid">
                  <label className="tk-field">
                    <span className="tk-field-label">Severity</span>
                    <select
                      className="tk-input"
                      value={nt.priority}
                      onChange={(e) => setNt((v) => ({ ...v, priority: e.target.value }))}
                    >
                      <option value="high">High</option>
                      <option value="normal">Normal</option>
                      <option value="low">Low</option>
                    </select>
                  </label>
                  <label className="tk-field">
                    <span className="tk-field-label">Status</span>
                    <select
                      className="tk-input"
                      value={nt.status}
                      onChange={(e) => setNt((v) => ({ ...v, status: e.target.value }))}
                    >
                      {STATUSES.map((s) => (
                        <option key={s.id} value={s.id}>
                          {s.label}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label className="tk-field">
                    <span className="tk-field-label">Due date</span>
                    <input
                      type="date"
                      className="tk-input"
                      value={nt.dueDate}
                      onChange={(e) => setNt((v) => ({ ...v, dueDate: e.target.value }))}
                    />
                  </label>
                </div>

                <label className="tk-field">
                  <span className="tk-field-label">Jira ticket</span>
                  <input
                    type="text"
                    className="tk-input"
                    placeholder="PROJ-123 or a ticket URL"
                    value={nt.jira}
                    onChange={(e) => setNt((v) => ({ ...v, jira: e.target.value }))}
                  />
                </label>

                <label className="tk-field">
                  <span className="tk-field-label">Details / analysis</span>
                  <textarea
                    className="tk-textarea"
                    placeholder="Notes, analysis, links, context…"
                    value={nt.description}
                    onChange={(e) => setNt((v) => ({ ...v, description: e.target.value }))}
                  />
                </label>
              </div>

              <div className="tk-modal-foot">
                <span />
                <div className="tk-modal-actions">
                  <button type="button" className="btn btn-secondary btn-sm" onClick={() => setAddOpen(false)}>
                    Cancel
                  </button>
                  <button type="submit" className="btn btn-primary btn-sm" disabled={!nt.text.trim()}>
                    <Plus size={14} aria-hidden="true" /> Create task
                  </button>
                </div>
              </div>
            </form>
          </div>
        )}

        {exportOpen && (
          <div
            className="tk-modal-overlay"
            role="dialog"
            aria-modal="true"
            aria-label="Export updates"
            onClick={(e) => {
              if (e.target === e.currentTarget) setExportOpen(false);
            }}
          >
            <div className="tk-modal">
              <div className="tk-modal-head">
                <h3 className="tk-modal-title">
                  <FileText size={16} aria-hidden="true" /> Updates
                </h3>
                <button
                  type="button"
                  className="icon-btn icon-btn-sm"
                  onClick={() => setExportOpen(false)}
                  aria-label="Close"
                >
                  <X size={16} aria-hidden="true" />
                </button>
              </div>

              <div className="tk-modal-controls">
                <label className="tk-field">
                  <span className="tk-field-label">Period</span>
                  <select className="tk-input" value={preset} onChange={(e) => setPreset(e.target.value)}>
                    {RANGE_OPTIONS.map((o) => (
                      <option key={o.id} value={o.id}>
                        {o.label}
                      </option>
                    ))}
                  </select>
                </label>
                {preset === 'day' && (
                  <label className="tk-field">
                    <span className="tk-field-label">Date</span>
                    <input
                      type="date"
                      className="tk-input"
                      lang="en-GB"
                      value={dailyDate}
                      onChange={(e) => setDailyDate(e.target.value)}
                    />
                  </label>
                )}
                {preset === 'custom' && (
                  <>
                    <label className="tk-field">
                      <span className="tk-field-label">From</span>
                      <input
                        type="date"
                        className="tk-input"
                        lang="en-GB"
                        value={cFrom}
                        onChange={(e) => setCFrom(e.target.value)}
                      />
                    </label>
                    <label className="tk-field">
                      <span className="tk-field-label">To</span>
                      <input
                        type="date"
                        className="tk-input"
                        lang="en-GB"
                        value={cTo}
                        onChange={(e) => setCTo(e.target.value)}
                      />
                    </label>
                  </>
                )}
              </div>

              <textarea className="tk-modal-preview" readOnly value={report} aria-label="Report preview" />

              <div className="tk-modal-foot">
                <span className="tk-modal-hint">Markdown — paste into email, Slack or a doc.</span>
                <div className="tk-modal-actions">
                  <button type="button" className="btn btn-secondary btn-sm" onClick={copyReport}>
                    <Copy size={14} aria-hidden="true" /> {copied ? 'Copied' : 'Copy'}
                  </button>
                  <button type="button" className="btn btn-primary btn-sm" onClick={downloadReport}>
                    <Download size={14} aria-hidden="true" /> Download .md
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
