// Helpers for a task's linked Jira ticket. A task stores either a ticket key
// (e.g. "PROJ-123") or a full URL; the Jira site base URL is a global setting.

// Build a browse URL, or null if it can't be resolved (key with no base set).
export function jiraUrl(value, base) {
  const v = (value || '').trim();
  if (!v) return null;
  if (/^https?:\/\//i.test(v)) return v;
  const b = (base || '').trim().replace(/\/+$/, '');
  if (!b) return null;
  return `${b}/browse/${encodeURIComponent(v)}`;
}

// A short label to show (the ticket key).
export function jiraLabel(value) {
  const v = (value || '').trim();
  if (!v) return '';
  if (/^https?:\/\//i.test(v)) {
    const m = v.match(/\/browse\/([^/?#]+)/i) || v.match(/([A-Za-z][A-Za-z0-9]+-\d+)/);
    return m ? decodeURIComponent(m[1]) : v;
  }
  return v;
}
