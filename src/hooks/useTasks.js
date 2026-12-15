import { useCallback, useMemo } from 'react';
import { usePersistedState } from './usePersistedState';
import { DEFAULT_STATUS, taskStatus } from '../lib/taskStatuses';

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

function compareTaskDefault(a, b) {
  if (a.done !== b.done) return a.done ? 1 : -1;
  const priorityDiff = PRIORITIES.indexOf(b.priority) - PRIORITIES.indexOf(a.priority);
  if (priorityDiff) return priorityDiff;
  const aOrder = a.priorityOrder;
  const bOrder = b.priorityOrder;
  if (Number.isFinite(aOrder) && Number.isFinite(bOrder) && aOrder !== bOrder) return aOrder - bOrder;
  if (Number.isFinite(aOrder) !== Number.isFinite(bOrder)) return Number.isFinite(aOrder) ? 1 : -1;
  return (b.createdAt ?? 0) - (a.createdAt ?? 0);
}

function compareTaskOrder(a, b, orderKey) {
  const aOrder = a[orderKey];
  const bOrder = b[orderKey];
  if (Number.isFinite(aOrder) && Number.isFinite(bOrder) && aOrder !== bOrder) return aOrder - bOrder;
  if (Number.isFinite(aOrder) !== Number.isFinite(bOrder)) return Number.isFinite(aOrder) ? 1 : -1;
  return compareTaskDefault(a, b);
}

function taskMatchesGroup(task, anchor, groupBy) {
  return groupBy === 'priority'
    ? task.priority === anchor.priority && task.done === anchor.done
    : taskStatus(task) === taskStatus(anchor);
}

function sortedTaskGroup(tasks, anchor, groupBy) {
  const orderKey = groupBy === 'priority' ? 'priorityOrder' : 'statusOrder';
  return tasks.filter((task) => taskMatchesGroup(task, anchor, groupBy))
    .sort((a, b) => compareTaskOrder(a, b, orderKey));
}

function reorderTaskList(tasks, id, targetId, groupBy, placement) {
  if (!['priority', 'status'].includes(groupBy) || !['before', 'after'].includes(placement)) return tasks;
  const current = tasks.find((task) => task.id === id);
  const target = tasks.find((task) => task.id === targetId);
  if (!current || !target || id === targetId || !taskMatchesGroup(target, current, groupBy)) return tasks;

  const orderKey = groupBy === 'priority' ? 'priorityOrder' : 'statusOrder';
  const group = sortedTaskGroup(tasks, current, groupBy);
  const currentIndex = group.findIndex((task) => task.id === id);
  group.splice(currentIndex, 1);
  let targetIndex = group.findIndex((task) => task.id === targetId);
  if (placement === 'after') targetIndex += 1;
  group.splice(targetIndex, 0, current);

  const positions = new Map(group.map((task, position) => [task.id, position]));
  return tasks.map((task) =>
    positions.has(task.id) ? { ...task, [orderKey]: positions.get(task.id) } : task
  );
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

  const moveTask = useCallback(
    (id, direction, groupBy) => {
      if (!['priority', 'status'].includes(groupBy) || ![-1, 1].includes(direction)) return;
      setTasks((prev) => {
        const current = prev.find((task) => task.id === id);
        if (!current) return prev;
        const group = sortedTaskGroup(prev, current, groupBy);
        const index = group.findIndex((task) => task.id === id);
        const target = group[index + direction];
        if (!target) return prev;
        return reorderTaskList(prev, id, target.id, groupBy, direction < 0 ? 'before' : 'after');
      });
    },
    [setTasks]
  );

  const reorderTask = useCallback(
    (id, targetId, groupBy, placement) =>
      setTasks((prev) => reorderTaskList(prev, id, targetId, groupBy, placement)),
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

  const sorted = useMemo(() => [...tasks].sort(compareTaskDefault), [tasks]);

  const openCount = useMemo(() => tasks.filter((t) => !t.done).length, [tasks]);
  const doneCount = tasks.length - openCount;

  return {
    tasks: sorted,
    openCount,
    doneCount,
    addTask,
    toggleTask,
    removeTask,
    moveTask,
    reorderTask,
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
