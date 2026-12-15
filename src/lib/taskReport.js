// Build a manager-friendly weekly update (Markdown) from the tasks you touched
// in a time range. "Touched" = activity (updatedAt / createdAt / a comment)
// falling inside [from, to].
import { STATUSES, taskStatus } from './taskStatuses';
import { jiraUrl, jiraLabel } from './jira';

function fmtDay(ts) {
  return new Date(ts).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
}

function fmtDayYear(ts) {
  return new Date(ts).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
}

// Tasks with any activity within [from, to].
export function tasksInRange(tasks, from, to) {
  return tasks.filter((t) => {
    const act = t.updatedAt || t.createdAt || 0;
    if (act >= from && act <= to) return true;
    if (t.createdAt >= from && t.createdAt <= to) return true;
    return (t.comments || []).some((c) => c.createdAt >= from && c.createdAt <= to);
  });
}

export function buildWeeklyReport(
  tasks,
  { from, to, jiraBase, jiraTicketPath, title = 'Weekly Update', now = Date.now() }
) {
  const included = tasksInRange(tasks, from, to);
  const out = [];
  out.push(`# ${title} — ${fmtDay(from)}–${fmtDayYear(to)}`);
  out.push('');
  out.push(
    `_${included.length} task${included.length === 1 ? '' : 's'} with activity · generated ${fmtDayYear(now)}_`
  );
  out.push('');

  if (included.length === 0) {
    out.push('No task activity in this period.');
    return out.join('\n') + '\n';
  }

  // At a glance — status counts among included tasks.
  const counts = {};
  for (const t of included) {
    const s = taskStatus(t);
    counts[s] = (counts[s] || 0) + 1;
  }
  out.push('## At a glance');
  for (const s of STATUSES) {
    if (counts[s.id]) out.push(`- ${s.label}: ${counts[s.id]}`);
  }
  out.push('');

  // Details grouped by status (lifecycle order).
  out.push('## Details');
  for (const s of STATUSES) {
    const group = included.filter((t) => taskStatus(t) === s.id);
    if (!group.length) continue;
    out.push('');
    out.push(`### ${s.label}`);
    for (const t of group) {
      const bits = [];
      const url = jiraUrl(t.jira, jiraBase, jiraTicketPath);
      if (t.jira) bits.push(url ? `[${jiraLabel(t.jira)}](${url})` : jiraLabel(t.jira));
      bits.push(`priority: ${t.priority}`);
      if (t.dueDate) bits.push(`due ${t.dueDate}`);
      const subs = t.subtasks || [];
      if (subs.length) bits.push(`subtasks ${subs.filter((x) => x.done).length}/${subs.length}`);
      out.push(`- **${t.text}**${bits.length ? `  — ${bits.join(' · ')}` : ''}`);

      if (t.description && t.description.trim()) {
        for (const line of t.description.trim().split('\n')) out.push(`  - ${line}`);
      }

      const cmts = (t.comments || [])
        .filter((c) => c.createdAt >= from && c.createdAt <= to)
        .sort((a, b) => a.createdAt - b.createdAt);
      if (cmts.length) {
        out.push('  - _Comments:_');
        for (const c of cmts) out.push(`    - (${fmtDay(c.createdAt)}) ${c.text}`);
      }
    }
  }

  return out.join('\n') + '\n';
}
