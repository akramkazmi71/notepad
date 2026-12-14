import { useCallback, useMemo } from 'react';
import { usePersistedState } from './usePersistedState';
import { DEFAULT_STATUS } from '../lib/taskStatuses';

const TASKS_KEY = 'tasks';

// Priority levels, ordered low → high. Sort weight is the array index, so a
// higher-priority task floats to the top among the still-open tasks.
export const PRIORITIES = ['low', 'normal', 'high'];

function uid() {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) return crypto.randomUUID();
  return `t_${Date.now()}_${Math.floor(Math.random() * 1e6)}`;
}

function nextPriority(p) {
  const i = PRIORITIES.indexOf(p);
  return PRIORITIES[(i + 1) % PRIORITIES.length];
}

// Owns the task list and its persistence. Tasks carry rich fields (status,
// description, dueDate, jira, comments, subtasks) plus createdAt/updatedAt;
// `updatedAt` is bumped on every edit so "activity in the last N days" can be
// computed for the weekly export.
export function useTasks() {
  const [tasks, setTasks] = usePersistedState(TASKS_KEY, []);

  // Apply an update to one task and stamp its updatedAt (last-activity time).
  const patch = useCallback(
    (id, fn) =>
      setTasks((prev) => prev.map((t) => (t.id === id ? { ...fn(t), updatedAt: Date.now() } : t))),
    [setTasks]
  );

  // addTask(text) or addTask(text, 'high') or addTask(text, { priority, status,
  // dueDate, jira, description }) — the object form is used by the full editor.
  const addTask = useCallback(
    (text, opts = {}) => {
      const trimmed = (text ?? '').trim();
      if (!trimmed) return;
      const o = typeof opts === 'string' ? { priority: opts } : opts || {};
      const prio = PRIORITIES.includes(o.priority) ? o.priority : 'normal';
      const status = o.status || DEFAULT_STATUS;
      const now = Date.now();
      setTasks((prev) => [
        {
          id: uid(),
          text: trimmed,
          done: status === 'done',
          priority: prio,
          status,
          description: o.description || '',
          dueDate: o.dueDate || '',
          jira: o.jira || '',
          comments: [],
          subtasks: [],
          createdAt: now,
          updatedAt: now,
        },
        ...prev,
      ]);
    },
    [setTasks]
  );

  // Toggling a main task cascades to all its subtasks and keeps status in sync.
  const toggleTask = useCallback(
    (id) =>
      patch(id, (t) => {
        const done = !t.done;
        const status = done ? 'done' : t.status === 'done' ? DEFAULT_STATUS : t.status || DEFAULT_STATUS;
        return { ...t, done, status, subtasks: (t.subtasks || []).map((s) => ({ ...s, done })) };
      }),
    [patch]
  );

  const removeTask = useCallback(
    (id) => setTasks((prev) => prev.filter((t) => t.id !== id)),
    [setTasks]
  );

  const cyclePriority = useCallback(
    (id) => patch(id, (t) => ({ ...t, priority: nextPriority(t.priority) })),
    [patch]
  );

  const clearCompleted = useCallback(
    () => setTasks((prev) => prev.filter((t) => !t.done)),
    [setTasks]
  );

  // ---- Subtasks ----
  const addSubtask = useCallback(
    (taskId, text) => {
      const trimmed = (text ?? '').trim();
      if (!trimmed) return;
      patch(taskId, (t) => ({
        ...t,
        subtasks: [...(t.subtasks || []), { id: uid(), text: trimmed, done: false }],
      }));
    },
    [patch]
  );

  const toggleSubtask = useCallback(
    (taskId, subId) =>
      patch(taskId, (t) => ({
        ...t,
        subtasks: (t.subtasks || []).map((s) => (s.id === subId ? { ...s, done: !s.done } : s)),
      })),
    [patch]
  );

  const removeSubtask = useCallback(
    (taskId, subId) =>
      patch(taskId, (t) => ({ ...t, subtasks: (t.subtasks || []).filter((s) => s.id !== subId) })),
    [patch]
  );

  // ---- Rich fields ----
  const setText = useCallback(
    (id, text) => {
      const trimmed = (text ?? '').trim();
      if (!trimmed) return;
      patch(id, (t) => ({ ...t, text: trimmed }));
    },
    [patch]
  );

  const setStatus = useCallback(
    (id, status) => patch(id, (t) => ({ ...t, status, done: status === 'done' })),
    [patch]
  );

  const setDescription = useCallback(
    (id, description) => patch(id, (t) => ({ ...t, description })),
    [patch]
  );

  const setDueDate = useCallback((id, dueDate) => patch(id, (t) => ({ ...t, dueDate })), [patch]);

  const setJira = useCallback((id, jira) => patch(id, (t) => ({ ...t, jira })), [patch]);

  const addComment = useCallback(
    (id, text) => {
      const trimmed = (text ?? '').trim();
      if (!trimmed) return;
      patch(id, (t) => ({
        ...t,
        comments: [...(t.comments || []), { id: uid(), text: trimmed, createdAt: Date.now() }],
      }));
    },
    [patch]
  );

  const removeComment = useCallback(
    (id, commentId) =>
      patch(id, (t) => ({ ...t, comments: (t.comments || []).filter((c) => c.id !== commentId) })),
    [patch]
  );

  const sorted = useMemo(() => {
    const weight = (t) => PRIORITIES.indexOf(t.priority);
    return [...tasks].sort((a, b) => {
      if (a.done !== b.done) return a.done ? 1 : -1; // open before done
      if (!a.done && weight(a) !== weight(b)) return weight(b) - weight(a); // high first
      return (b.createdAt ?? 0) - (a.createdAt ?? 0); // newest first
    });
  }, [tasks]);

  const openCount = useMemo(() => tasks.filter((t) => !t.done).length, [tasks]);
  const doneCount = tasks.length - openCount;

  return {
    tasks: sorted,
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
    setText,
    setStatus,
    setDescription,
    setDueDate,
    setJira,
    addComment,
    removeComment,
  };
}
