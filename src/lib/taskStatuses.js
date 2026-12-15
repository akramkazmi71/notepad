// Workflow statuses a task can be assigned. Order reflects a rough lifecycle,
// which the Tasks page uses for grouping and the analysis breakdown.
export const STATUSES = [
  { id: 'backlog', label: 'Backlog', color: '#8a94a6' },
  { id: 'todo', label: 'To Do', color: '#6b7280' },
  { id: 'in_dev', label: 'In Progress', color: '#4f93f7' },
  { id: 'discussion', label: 'Under Discussion', color: '#ec4899' },
  { id: 'analysis', label: 'Analysis Provided', color: '#38bdf8' },
  { id: 'dependency', label: 'Dependency (other teams)', color: '#f59e0b' },
  { id: 'qa', label: 'Under QA', color: '#a78bfa' },
  { id: 'review', label: 'Ready for Review', color: '#c084fc' },
  { id: 'ready_prod', label: 'Ready for Prod', color: '#2dd4bf' },
  { id: 'on_hold', label: 'On Hold', color: '#fb923c' },
  { id: 'done', label: 'Done', color: '#22c55e' },
  { id: 'cancelled', label: 'Cancelled', color: '#ef4444' },
];

export const DEFAULT_STATUS = 'todo';
const MAP = Object.fromEntries(STATUSES.map((s) => [s.id, s]));

export function statusMeta(id) {
  return MAP[id] || MAP[DEFAULT_STATUS];
}

// Treat "Done" as the completion state (Cancelled is closed but not completed).
export function isDoneStatus(id) {
  return id === 'done';
}

// Normalise a (possibly older) task to a status id.
export function taskStatus(task) {
  if (task.status && MAP[task.status]) return task.status;
  return task.done ? 'done' : DEFAULT_STATUS;
}
