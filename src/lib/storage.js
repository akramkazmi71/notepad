// Namespaced localStorage helpers. All values are JSON-encoded.
// Every call is wrapped so the app keeps working in restricted/private
// environments where localStorage can throw.
const NS = 'textpad';

export function load(key, fallback) {
  try {
    const raw = localStorage.getItem(`${NS}.${key}`);
    return raw === null ? fallback : JSON.parse(raw);
  } catch {
    return fallback;
  }
}

export function save(key, value) {
  try {
    localStorage.setItem(`${NS}.${key}`, JSON.stringify(value));
  } catch {
    // Ignore storage errors (quota, disabled storage, etc.).
  }
}

export function remove(key) {
  try {
    localStorage.removeItem(`${NS}.${key}`);
  } catch {
    // Ignore.
  }
}
