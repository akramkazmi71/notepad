// Backup / restore for everything the app keeps in localStorage. All app data
// is namespaced under the `textpad.` prefix (see lib/storage.js), so a backup is
// simply every `textpad.*` entry. Values are stored as their raw strings so a
// round-trip never re-serializes or loses precision.
const PREFIX = 'textpad.';
const LAST_BACKUP_KEY = 'textpad.lastBackup';

function allKeys() {
  const keys = [];
  try {
    for (let i = 0; i < localStorage.length; i += 1) {
      const k = localStorage.key(i);
      if (k && k.startsWith(PREFIX)) keys.push(k);
    }
  } catch {
    /* storage disabled */
  }
  return keys;
}

// { keyCount, bytes } — a rough size of stored data.
export function storageInfo() {
  let bytes = 0;
  const keys = allKeys().filter((k) => k !== LAST_BACKUP_KEY);
  for (const k of keys) {
    const v = localStorage.getItem(k) ?? '';
    bytes += k.length + v.length;
  }
  return { keyCount: keys.length, bytes };
}

export function markBackedUp() {
  try {
    localStorage.setItem(LAST_BACKUP_KEY, JSON.stringify(Date.now()));
  } catch {
    /* ignore */
  }
}

// Epoch ms of the last export, or null.
export function lastBackup() {
  try {
    const raw = localStorage.getItem(LAST_BACKUP_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

// Build the backup payload (excludes the last-backup bookkeeping key).
export function buildBackup() {
  const items = {};
  for (const k of allKeys()) {
    if (k === LAST_BACKUP_KEY) continue;
    items[k] = localStorage.getItem(k);
  }
  return { app: 'textpad', version: 1, exportedAt: new Date().toISOString(), items };
}

// Trigger a download of the backup file. Returns the number of entries saved.
export function downloadBackup() {
  const payload = buildBackup();
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const d = new Date();
  const stamp = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const a = document.createElement('a');
  a.href = url;
  a.download = `textpad-backup-${stamp}.json`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
  markBackedUp();
  return Object.keys(payload.items).length;
}

// Restore from a backup JSON string. Returns the number of entries written.
// Throws with a readable message on bad input.
export function importBackup(json) {
  let parsed;
  try {
    parsed = JSON.parse(json);
  } catch {
    throw new Error('That file is not valid JSON.');
  }
  const items = parsed && parsed.items;
  if (!items || typeof items !== 'object') {
    throw new Error('That does not look like a Textpad backup file.');
  }
  let count = 0;
  for (const [k, v] of Object.entries(items)) {
    if (typeof k !== 'string' || !k.startsWith(PREFIX)) continue;
    try {
      localStorage.setItem(k, typeof v === 'string' ? v : JSON.stringify(v));
      count += 1;
    } catch {
      /* quota / disabled */
    }
  }
  return count;
}

// Remove every app key from storage.
export function clearAllData() {
  for (const k of allKeys()) {
    try {
      localStorage.removeItem(k);
    } catch {
      /* ignore */
    }
  }
}
