// Pure cron logic: field parsing, validation, human-readable description, and
// next-run-times computation for a standard 5-field cron expression.
// This module is UI-free so it can be unit-tested in isolation.

// ── Field metadata ──────────────────────────────────────────────────────────
export const MONTH_NAMES = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];
export const DAY_NAMES = [
  'Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday',
];

export const FIELDS = [
  { key: 'minute', label: 'Minute', min: 0, max: 59 },
  { key: 'hour', label: 'Hour', min: 0, max: 23 },
  { key: 'dom', label: 'Day of month', min: 1, max: 31 },
  { key: 'month', label: 'Month', min: 1, max: 12 },
  { key: 'dow', label: 'Day of week', min: 0, max: 6 },
];

const MAX_MINUTES_SEARCH = 366 * 5 * 24 * 60; // cap ~5 years of minute steps

// Pure-integer parse: returns NaN for anything that is not all digits.
function toInt(s) {
  return /^\d+$/.test(s) ? Number(s) : NaN;
}

const pad2 = (n) => String(n).padStart(2, '0');

function ordinal(n) {
  const s = ['th', 'st', 'nd', 'rd'];
  const v = n % 100;
  return n + (s[(v - 20) % 10] || s[v] || s[0]);
}

// Oxford-style list join: ['a'] -> 'a', ['a','b'] -> 'a and b',
// ['a','b','c'] -> 'a, b and c'.
function joinList(items) {
  if (items.length === 0) return '';
  if (items.length === 1) return items[0];
  return `${items.slice(0, -1).join(', ')} and ${items[items.length - 1]}`;
}

// ── Parsing ─────────────────────────────────────────────────────────────────
// Parse one field into { raw, set:Set<number>, parts:[descriptor] } or
// { raw, error:string }. Supports: *, */n, a-b, a-b/n, a/n and comma lists.
export function parseField(raw, { label, min, max }) {
  const value = raw.trim();
  if (value === '') return { raw, error: `${label} is empty.` };

  const set = new Set();
  const parts = [];

  const addRange = (start, end, step) => {
    for (let v = start; v <= end; v += step) set.add(v);
  };

  const outOfRange = (v) =>
    `${label} value "${v}" is out of range (${min}–${max}).`;

  for (const rawSeg of value.split(',')) {
    const seg = rawSeg.trim();
    if (seg === '') return { raw, error: `${label} has an empty list item.` };

    // Optional step suffix "/n".
    let base = seg;
    let step = null;
    if (seg.includes('/')) {
      const bits = seg.split('/');
      if (bits.length !== 2) return { raw, error: `${label}: invalid step "${seg}".` };
      base = bits[0].trim();
      const stepN = toInt(bits[1].trim());
      if (!Number.isFinite(stepN) || stepN < 1) {
        return { raw, error: `${label}: step must be a positive integer in "${seg}".` };
      }
      step = stepN;
    }

    if (base === '*') {
      if (step) {
        addRange(min, max, step);
        parts.push({ kind: 'step', step });
      } else {
        addRange(min, max, 1);
        parts.push({ kind: 'all' });
      }
    } else if (base.includes('-')) {
      const [aRaw, bRaw] = base.split('-');
      const a = toInt((aRaw || '').trim());
      const b = toInt((bRaw || '').trim());
      if (!Number.isFinite(a) || !Number.isFinite(b)) {
        return { raw, error: `${label}: invalid range "${base}".` };
      }
      if (a < min || a > max) return { raw, error: outOfRange(a) };
      if (b < min || b > max) return { raw, error: outOfRange(b) };
      if (a > b) return { raw, error: `${label}: range start greater than end in "${base}".` };
      addRange(a, b, step || 1);
      parts.push(step ? { kind: 'rangeStep', start: a, end: b, step } : { kind: 'range', start: a, end: b });
    } else {
      const v = toInt(base);
      if (!Number.isFinite(v)) return { raw, error: `${label}: invalid value "${base}".` };
      if (v < min || v > max) return { raw, error: outOfRange(v) };
      if (step) {
        addRange(v, max, step);
        parts.push({ kind: 'stepFrom', start: v, step });
      } else {
        set.add(v);
        parts.push({ kind: 'single', value: v });
      }
    }
  }

  return { raw, set, parts };
}

// Parse the whole 5-field expression.
export function parseCron(expr) {
  const tokens = expr.trim().split(/\s+/).filter(Boolean);
  if (tokens.length === 0) return { error: 'Enter a cron expression.' };
  if (tokens.length !== 5) {
    return { error: `Expected 5 fields (minute hour day-of-month month day-of-week), got ${tokens.length}.` };
  }

  const fields = {};
  for (let i = 0; i < FIELDS.length; i += 1) {
    const meta = FIELDS[i];
    const parsed = parseField(tokens[i], meta);
    if (parsed.error) return { error: parsed.error };
    fields[meta.key] = parsed;
  }
  return { fields };
}

// ── Description ─────────────────────────────────────────────────────────────
const isAll = (f) => f.parts.length === 1 && f.parts[0].kind === 'all';
const singleValue = (f) =>
  f.parts.length === 1 && f.parts[0].kind === 'single' ? f.parts[0].value : null;

// Describe a field's parts using a value formatter and a unit noun.
export function describeParts(parts, fmt, unit) {
  const segs = parts.map((p) => {
    switch (p.kind) {
      case 'all':
        return `every ${unit}`;
      case 'step':
        return `every ${ordinal(p.step)} ${unit}`;
      case 'stepFrom':
        return `every ${ordinal(p.step)} ${unit} from ${fmt(p.start)}`;
      case 'range':
        return `${fmt(p.start)} through ${fmt(p.end)}`;
      case 'rangeStep':
        return `every ${ordinal(p.step)} ${unit} from ${fmt(p.start)} through ${fmt(p.end)}`;
      case 'single':
      default:
        return fmt(p.value);
    }
  });
  return joinList(segs);
}

export function describeCron(fields) {
  const { minute, hour, dom, month, dow } = fields;
  const mAll = isAll(minute);
  const hAll = isAll(hour);
  const m = singleValue(minute);
  const h = singleValue(hour);

  // ── Time clause (minute + hour) ──
  let time;
  if (mAll && hAll) {
    time = 'Every minute';
  } else if (hAll) {
    time = `At ${describeParts(minute.parts, (v) => `minute ${v}`, 'minute')}`;
  } else if (m !== null && h !== null) {
    time = `At ${pad2(h)}:${pad2(m)}`;
  } else if (m !== null) {
    time = `At minute ${m} past ${describeParts(hour.parts, (v) => `hour ${v}`, 'hour')}`;
  } else {
    time = `At ${describeParts(minute.parts, (v) => `minute ${v}`, 'minute')} past ${describeParts(
      hour.parts,
      (v) => `hour ${v}`,
      'hour'
    )}`;
  }

  // ── Day clause (day-of-month OR day-of-week per cron semantics) ──
  const dayClauses = [];
  if (!isAll(dom)) {
    dayClauses.push(`on ${describeParts(dom.parts, (v) => `day-of-month ${v}`, 'day')}`);
  }
  if (!isAll(dow)) {
    dayClauses.push(`on ${describeParts(dow.parts, (v) => DAY_NAMES[v], 'day-of-week')}`);
  }
  // When both are restricted, cron runs when EITHER matches → join with "or".
  const dayClause = dayClauses.length ? ` ${dayClauses.join(' or ')}` : '';

  // ── Month clause ──
  const monthClause = isAll(month)
    ? ''
    : ` in ${describeParts(month.parts, (v) => MONTH_NAMES[v - 1], 'month')}`;

  return `${time}${dayClause}${monthClause}.`;
}

// ── Next run times ──────────────────────────────────────────────────────────
export function nextRuns(fields, from, count = 5) {
  const { minute, hour, dom, month, dow } = fields;
  const domRestricted = !isAll(dom);
  const dowRestricted = !isAll(dow);

  const results = [];
  const d = new Date(from);
  d.setSeconds(0, 0);
  d.setMinutes(d.getMinutes() + 1); // start strictly after "now"

  for (let i = 0; i < MAX_MINUTES_SEARCH && results.length < count; i += 1) {
    if (
      minute.set.has(d.getMinutes()) &&
      hour.set.has(d.getHours()) &&
      month.set.has(d.getMonth() + 1)
    ) {
      const domOK = dom.set.has(d.getDate());
      const dowOK = dow.set.has(d.getDay()); // getDay(): 0=Sunday matches cron
      let dayMatch;
      if (domRestricted && dowRestricted) dayMatch = domOK || dowOK;
      else if (domRestricted) dayMatch = domOK;
      else if (dowRestricted) dayMatch = dowOK;
      else dayMatch = true;
      if (dayMatch) results.push(new Date(d));
    }
    d.setMinutes(d.getMinutes() + 1);
  }
  return results;
}
