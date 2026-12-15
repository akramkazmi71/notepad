import { buildWeeklyReport, tasksInRange } from './taskReport';

const DAY = 86400000;
const NOW = 1_700_000_000_000;
const FROM = NOW - 7 * DAY;

function mk(over = {}) {
  return {
    id: 'x',
    text: 'T',
    status: 'in_dev',
    priority: 'normal',
    dueDate: '',
    jira: '',
    subtasks: [],
    comments: [],
    createdAt: NOW - 20 * DAY,
    updatedAt: NOW - 20 * DAY,
    ...over,
  };
}

describe('taskReport', () => {
  it('includes tasks with activity in range and excludes stale ones', () => {
    const tasks = [
      mk({ id: 'a', updatedAt: NOW - 2 * DAY }),
      mk({ id: 'b', updatedAt: NOW - 40 * DAY, createdAt: NOW - 40 * DAY }),
      mk({
        id: 'c',
        updatedAt: NOW - 40 * DAY,
        createdAt: NOW - 40 * DAY,
        comments: [{ id: '1', text: 'hi', createdAt: NOW - 1 * DAY }],
      }),
    ];
    const ids = tasksInRange(tasks, FROM, NOW).map((t) => t.id);
    expect(ids).toContain('a');
    expect(ids).toContain('c'); // pulled in by a recent comment
    expect(ids).not.toContain('b');
  });

  it('renders markdown with grouped status, Jira link and only in-range comments', () => {
    const tasks = [
      mk({
        id: 'a',
        text: 'Export feature',
        status: 'in_dev',
        jira: 'PROJ-1',
        updatedAt: NOW - 1 * DAY,
        comments: [
          { id: '1', text: 'recent note', createdAt: NOW - 1 * DAY },
          { id: '2', text: 'old note', createdAt: NOW - 30 * DAY },
        ],
      }),
    ];
    const md = buildWeeklyReport(tasks, { from: FROM, to: NOW, jiraBase: 'https://t.atlassian.net', now: NOW });
    expect(md).toContain('# Weekly Update');
    expect(md).toMatch(/# Weekly Update — \d{2}\/\d{2}\/2023–\d{2}\/\d{2}\/2023/);
    expect(md).toContain('### In Progress');
    expect(md).toContain('**Export feature**');
    expect(md).toContain('[PROJ-1](https://t.atlassian.net/browse/PROJ-1)');
    expect(md).toContain('recent note');
    expect(md).not.toContain('old note');
  });

  it('renders a daily update for a single day', () => {
    const dayStart = new Date('2024-01-15T00:00:00').getTime();
    const dayEnd = new Date('2024-01-16T00:00:00').getTime() - 1;
    const tasks = [
      mk({ id: 'today', text: 'Today task', updatedAt: dayStart + 1000 }),
      mk({ id: 'yesterday', text: 'Yesterday task', updatedAt: dayStart - 1000 }),
    ];
    const md = buildWeeklyReport(tasks, {
      from: dayStart,
      to: dayEnd,
      title: 'Daily Update',
      now: dayEnd,
    });

    expect(md).toContain('# Daily Update');
    expect(md).toContain('15/01/2024–15/01/2024');
    expect(md).toContain('Today task');
    expect(md).not.toContain('Yesterday task');
  });

  it('says there was no activity for an empty period', () => {
    const md = buildWeeklyReport([], { from: FROM, to: NOW, now: NOW });
    expect(md).toContain('No task activity');
  });
});
