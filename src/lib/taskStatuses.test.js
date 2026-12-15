import { STATUSES, DEFAULT_STATUS, statusMeta, isDoneStatus, taskStatus } from './taskStatuses';

describe('taskStatuses', () => {
  it('has unique ids and a label + hex color for each', () => {
    const ids = STATUSES.map((s) => s.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const s of STATUSES) {
      expect(s.label).toBeTruthy();
      expect(s.color).toMatch(/^#[0-9a-f]{3,6}$/i);
    }
  });

  it('statusMeta resolves known ids and falls back to the default', () => {
    expect(statusMeta('in_dev').label).toBe('In Progress');
    expect(statusMeta('discussion').label).toBe('Under Discussion');
    expect(statusMeta('nope').id).toBe(DEFAULT_STATUS);
  });

  it('isDoneStatus is true only for done', () => {
    expect(isDoneStatus('done')).toBe(true);
    expect(isDoneStatus('qa')).toBe(false);
    expect(isDoneStatus('cancelled')).toBe(false);
  });

  it('taskStatus normalises legacy/invalid tasks', () => {
    expect(taskStatus({ status: 'qa' })).toBe('qa');
    expect(taskStatus({ status: 'discussion' })).toBe('discussion');
    expect(taskStatus({ done: true })).toBe('done');
    expect(taskStatus({ done: false })).toBe(DEFAULT_STATUS);
    expect(taskStatus({ status: 'bogus', done: true })).toBe('done');
  });
});
