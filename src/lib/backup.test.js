import {
  buildBackup,
  importBackup,
  storageInfo,
  clearAllData,
  markBackedUp,
  lastBackup,
} from './backup';

describe('backup', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('backs up only textpad.* keys and restores them', () => {
    localStorage.setItem('textpad.notes', '[1,2]');
    localStorage.setItem('textpad.tasks', '[]');
    localStorage.setItem('other.key', 'x'); // not namespaced

    const payload = buildBackup();
    expect(payload.app).toBe('textpad');
    expect(Object.keys(payload.items).sort()).toEqual(['textpad.notes', 'textpad.tasks']);

    clearAllData();
    expect(localStorage.getItem('textpad.notes')).toBeNull();
    // non-namespaced keys are left alone
    expect(localStorage.getItem('other.key')).toBe('x');

    const n = importBackup(JSON.stringify(payload));
    expect(n).toBe(2);
    expect(localStorage.getItem('textpad.notes')).toBe('[1,2]');
  });

  it('storageInfo counts namespaced keys (excluding the lastBackup marker)', () => {
    localStorage.setItem('textpad.a', 'hello');
    markBackedUp();
    const info = storageInfo();
    expect(info.keyCount).toBe(1);
    expect(info.bytes).toBeGreaterThan(0);
  });

  it('import rejects non-JSON and non-backup files', () => {
    expect(() => importBackup('not json')).toThrow();
    expect(() => importBackup('{"foo":1}')).toThrow();
  });

  it('lastBackup round-trips through markBackedUp', () => {
    expect(lastBackup()).toBeNull();
    markBackedUp();
    expect(typeof lastBackup()).toBe('number');
  });
});
