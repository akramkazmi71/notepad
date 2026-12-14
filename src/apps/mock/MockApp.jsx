import { useMemo, useState, useCallback } from 'react';
import { Dices, Copy, RefreshCw, Plus, Trash2, Check } from 'lucide-react';
import { usePersistedState } from '../../hooks/usePersistedState';
import './MockApp.css';

/* ------------------------------------------------------------------ */
/* Sample data (all inline — no network, no deps)                      */
/* ------------------------------------------------------------------ */

const FIRST_NAMES = [
  'James', 'Mary', 'John', 'Patricia', 'Robert', 'Jennifer', 'Michael', 'Linda',
  'William', 'Elizabeth', 'David', 'Barbara', 'Richard', 'Susan', 'Joseph', 'Jessica',
  'Thomas', 'Sarah', 'Charles', 'Karen', 'Christopher', 'Nancy', 'Daniel', 'Lisa',
  'Matthew', 'Betty', 'Anthony', 'Margaret', 'Mark', 'Sandra', 'Donald', 'Ashley',
  'Steven', 'Kimberly', 'Paul', 'Emily', 'Andrew', 'Donna', 'Joshua', 'Michelle',
  'Amir', 'Priya', 'Chen', 'Sofia', 'Omar', 'Yuki', 'Aisha', 'Diego',
];

const LAST_NAMES = [
  'Smith', 'Johnson', 'Williams', 'Brown', 'Jones', 'Garcia', 'Miller', 'Davis',
  'Rodriguez', 'Martinez', 'Hernandez', 'Lopez', 'Gonzalez', 'Wilson', 'Anderson', 'Thomas',
  'Taylor', 'Moore', 'Jackson', 'Martin', 'Lee', 'Perez', 'Thompson', 'White',
  'Harris', 'Sanchez', 'Clark', 'Ramirez', 'Lewis', 'Robinson', 'Walker', 'Young',
  'Allen', 'King', 'Wright', 'Scott', 'Torres', 'Nguyen', 'Hill', 'Flores',
  'Khan', 'Patel', 'Kim', 'Rossi', 'Mueller', 'Silva', 'Haddad', 'Novak',
];

const WORDS = [
  'lorem', 'ipsum', 'dolor', 'sit', 'amet', 'consectetur', 'adipiscing', 'elit',
  'sed', 'eiusmod', 'tempor', 'incididunt', 'labore', 'magna', 'aliqua', 'enim',
  'minim', 'veniam', 'quis', 'nostrud', 'ullamco', 'laboris', 'aliquip', 'commodo',
  'consequat', 'aute', 'irure', 'voluptate', 'velit', 'esse',
];

const CITIES = [
  'London', 'New York', 'Paris', 'Tokyo', 'Berlin', 'Madrid', 'Rome', 'Toronto',
  'Sydney', 'Mumbai', 'Dubai', 'Singapore', 'Cairo', 'Lagos', 'Lima', 'Seoul',
  'Oslo', 'Vienna', 'Prague', 'Dublin',
];

const COUNTRIES = [
  'United States', 'Canada', 'United Kingdom', 'France', 'Germany', 'Spain', 'Italy', 'Japan',
  'Australia', 'India', 'Brazil', 'Mexico', 'Nigeria', 'Egypt', 'Singapore', 'South Korea',
  'Norway', 'Austria', 'Ireland', 'Netherlands',
];

/* ------------------------------------------------------------------ */
/* Primitive random helpers                                            */
/* ------------------------------------------------------------------ */

const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
const randInt = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;

function makeUuid() {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  // RFC4122-ish v4 fallback.
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

const slug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, '');

/* ------------------------------------------------------------------ */
/* Field types                                                         */
/* ------------------------------------------------------------------ */

const FIELD_TYPES = [
  { value: 'firstName', label: 'First name' },
  { value: 'lastName', label: 'Last name' },
  { value: 'fullName', label: 'Full name' },
  { value: 'email', label: 'Email' },
  { value: 'username', label: 'Username' },
  { value: 'uuid', label: 'UUID' },
  { value: 'integer', label: 'Integer' },
  { value: 'decimal', label: 'Decimal' },
  { value: 'boolean', label: 'Boolean' },
  { value: 'date', label: 'Date (ISO)' },
  { value: 'lorem', label: 'Lorem words' },
  { value: 'phone', label: 'Phone' },
  { value: 'city', label: 'City' },
  { value: 'country', label: 'Country' },
];

const TYPE_LABELS = Object.fromEntries(FIELD_TYPES.map((t) => [t.value, t.label]));

// Generate a single value for a field. `ctx` caches per-row derived data
// (first/last name) so that email/username stay consistent within a row.
function genValue(field, ctx) {
  switch (field.type) {
    case 'firstName':
      return ctx.first;
    case 'lastName':
      return ctx.last;
    case 'fullName':
      return `${ctx.first} ${ctx.last}`;
    case 'email':
      return `${slug(ctx.first)}.${slug(ctx.last)}@example.com`;
    case 'username':
      return `${slug(ctx.first)}${slug(ctx.last)}${randInt(1, 99)}`;
    case 'uuid':
      return makeUuid();
    case 'integer': {
      const min = Number.isFinite(field.min) ? field.min : 0;
      const max = Number.isFinite(field.max) ? field.max : 1000;
      const lo = Math.min(min, max);
      const hi = Math.max(min, max);
      return randInt(lo, hi);
    }
    case 'decimal': {
      const min = Number.isFinite(field.min) ? field.min : 0;
      const max = Number.isFinite(field.max) ? field.max : 1000;
      const lo = Math.min(min, max);
      const hi = Math.max(min, max);
      return Math.round((Math.random() * (hi - lo) + lo) * 100) / 100;
    }
    case 'boolean':
      return Math.random() < 0.5;
    case 'date': {
      // Random instant within +/- ~5 years of now.
      const span = 5 * 365 * 24 * 60 * 60 * 1000;
      const t = Date.now() + Math.floor((Math.random() * 2 - 1) * span);
      return new Date(t).toISOString();
    }
    case 'lorem': {
      const n = randInt(3, 8);
      return Array.from({ length: n }, () => pick(WORDS)).join(' ');
    }
    case 'phone':
      return `+1 (${randInt(200, 999)}) ${randInt(200, 999)}-${String(randInt(0, 9999)).padStart(4, '0')}`;
    case 'city':
      return pick(CITIES);
    case 'country':
      return pick(COUNTRIES);
    default:
      return '';
  }
}

// Build one record (object keyed by field name) from the field config.
function genRow(fields) {
  const ctx = { first: pick(FIRST_NAMES), last: pick(LAST_NAMES) };
  const row = {};
  const used = {};
  fields.forEach((f, idx) => {
    let key = (f.name || '').trim() || `field${idx + 1}`;
    // De-dupe column keys so JSON/CSV stay well-formed.
    if (used[key] !== undefined) {
      used[key] += 1;
      key = `${key}_${used[key]}`;
    } else {
      used[key] = 0;
    }
    row[key] = genValue(f, ctx);
  });
  return row;
}

/* ------------------------------------------------------------------ */
/* Output formatters                                                   */
/* ------------------------------------------------------------------ */

function toJson(rows) {
  return JSON.stringify(rows, null, 2);
}

function csvCell(v) {
  if (v === null || v === undefined) return '';
  const s = String(v);
  if (/[",\n\r]/.test(s)) return `"${s.replace(/"/g, '""')}"`;
  return s;
}

function toCsv(rows) {
  if (rows.length === 0) return '';
  const headers = Object.keys(rows[0]);
  const lines = [headers.map(csvCell).join(',')];
  for (const r of rows) {
    lines.push(headers.map((h) => csvCell(r[h])).join(','));
  }
  return lines.join('\n');
}

function sqlLiteral(v) {
  if (v === null || v === undefined) return 'NULL';
  if (typeof v === 'number') return String(v);
  if (typeof v === 'boolean') return v ? 'TRUE' : 'FALSE';
  return `'${String(v).replace(/'/g, "''")}'`;
}

function toSql(rows) {
  if (rows.length === 0) return '';
  const headers = Object.keys(rows[0]);
  const cols = headers.map((h) => `"${h}"`).join(', ');
  return rows
    .map(
      (r) =>
        `INSERT INTO mock_data (${cols}) VALUES (${headers
          .map((h) => sqlLiteral(r[h]))
          .join(', ')});`
    )
    .join('\n');
}

function formatRows(rows, format) {
  switch (format) {
    case 'csv':
      return toCsv(rows);
    case 'sql':
      return toSql(rows);
    case 'json':
    default:
      return toJson(rows);
  }
}

/* ------------------------------------------------------------------ */
/* Defaults                                                            */
/* ------------------------------------------------------------------ */

const DEFAULT_FIELDS = [
  { name: 'id', type: 'uuid' },
  { name: 'name', type: 'fullName' },
  { name: 'email', type: 'email' },
];

const NUMERIC_TYPES = new Set(['integer', 'decimal']);

let fieldKeySeq = 0;
const newKey = () => `fk${fieldKeySeq++}`;

export default function MockApp() {
  // Each field gets a stable React key for list rendering.
  const [fields, setFields] = usePersistedState('mockFields', DEFAULT_FIELDS);
  const [count, setCount] = usePersistedState('mockCount', 10);
  const [format, setFormat] = usePersistedState('mockFormat', 'json');

  // Stable keys kept in component state, aligned by index to `fields`.
  const [keys, setKeys] = useState(() => fields.map(() => newKey()));
  const keyAt = (i) => keys[i] || `idx${i}`;

  const [output, setOutput] = useState('');
  const [copied, setCopied] = useState(false);

  const clampCount = (n) => {
    const v = Math.round(Number(n));
    if (!Number.isFinite(v)) return 1;
    return Math.min(1000, Math.max(1, v));
  };

  const setField = (i, patch) => {
    setFields((prev) => prev.map((f, idx) => (idx === i ? { ...f, ...patch } : f)));
  };

  const addField = () => {
    setFields((prev) => [...prev, { name: `field${prev.length + 1}`, type: 'firstName' }]);
    setKeys((prev) => [...prev, newKey()]);
  };

  const removeField = (i) => {
    setFields((prev) => prev.filter((_, idx) => idx !== i));
    setKeys((prev) => prev.filter((_, idx) => idx !== i));
  };

  const generate = useCallback(() => {
    const n = clampCount(count);
    const rows = Array.from({ length: n }, () => genRow(fields));
    setOutput(formatRows(rows, format));
    setCopied(false);
  }, [count, fields, format]);

  const copy = async () => {
    if (!output) return;
    try {
      await navigator.clipboard.writeText(output);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      // Clipboard may be unavailable (e.g. insecure context) — ignore.
    }
  };

  const fieldCount = fields.length;
  const canGenerate = fieldCount > 0;

  const outputLang = useMemo(() => {
    if (format === 'csv') return 'CSV';
    if (format === 'sql') return 'SQL';
    return 'JSON';
  }, [format]);

  return (
    <div className="tool-app">
      <div className="mock-scroll">
        {/* Field builder */}
        <section className="mock-panel" aria-label="Field builder">
          <div className="mock-panel-head">
            <Dices size={16} aria-hidden="true" />
            <span>Fields</span>
            <span className="mock-panel-count">{fieldCount}</span>
          </div>

          <div className="mock-fields" role="list">
            {fields.map((f, i) => {
              const isNumeric = NUMERIC_TYPES.has(f.type);
              return (
                <div className="mock-field" role="listitem" key={keyAt(i)}>
                  <input
                    type="text"
                    className="mock-input mock-field-name"
                    value={f.name}
                    placeholder="field name"
                    aria-label={`Field ${i + 1} name`}
                    onChange={(e) => setField(i, { name: e.target.value })}
                  />
                  <select
                    className="mock-input mock-field-type"
                    value={f.type}
                    aria-label={`Field ${i + 1} type`}
                    onChange={(e) => setField(i, { type: e.target.value })}
                  >
                    {FIELD_TYPES.map((t) => (
                      <option key={t.value} value={t.value}>
                        {t.label}
                      </option>
                    ))}
                  </select>

                  {isNumeric ? (
                    <div className="mock-range">
                      <input
                        type="number"
                        className="mock-input mock-num"
                        value={f.min ?? 0}
                        aria-label={`Field ${i + 1} minimum`}
                        title="Min"
                        onChange={(e) => setField(i, { min: Number(e.target.value) })}
                      />
                      <span className="mock-range-sep">to</span>
                      <input
                        type="number"
                        className="mock-input mock-num"
                        value={f.max ?? 1000}
                        aria-label={`Field ${i + 1} maximum`}
                        title="Max"
                        onChange={(e) => setField(i, { max: Number(e.target.value) })}
                      />
                    </div>
                  ) : (
                    <span className="mock-range mock-range-empty" aria-hidden="true" />
                  )}

                  <button
                    type="button"
                    className="icon-btn mock-field-del"
                    onClick={() => removeField(i)}
                    aria-label={`Remove field ${f.name || i + 1}`}
                    title="Remove field"
                  >
                    <Trash2 size={16} aria-hidden="true" />
                  </button>
                </div>
              );
            })}

            {fieldCount === 0 && (
              <p className="mock-empty">No fields yet. Add one to get started.</p>
            )}
          </div>

          <button type="button" className="btn btn-secondary btn-sm mock-add" onClick={addField}>
            <Plus size={15} aria-hidden="true" />
            Add field
          </button>
        </section>

        {/* Controls */}
        <section className="mock-controls" aria-label="Output options">
          <label className="mock-ctl">
            <span className="mock-ctl-label">Rows</span>
            <input
              type="number"
              className="mock-input mock-count"
              min={1}
              max={1000}
              value={count}
              aria-label="Number of rows"
              onChange={(e) => setCount(e.target.value)}
              onBlur={(e) => setCount(clampCount(e.target.value))}
            />
          </label>

          <label className="mock-ctl">
            <span className="mock-ctl-label">Format</span>
            <select
              className="mock-input mock-format"
              value={format}
              aria-label="Output format"
              onChange={(e) => setFormat(e.target.value)}
            >
              <option value="json">JSON</option>
              <option value="csv">CSV</option>
              <option value="sql">SQL inserts</option>
            </select>
          </label>

          <div className="mock-ctl-actions">
            <button
              type="button"
              className="btn btn-primary mock-generate"
              onClick={generate}
              disabled={!canGenerate}
            >
              {output ? <RefreshCw size={15} aria-hidden="true" /> : <Dices size={15} aria-hidden="true" />}
              {output ? 'Regenerate' : 'Generate'}
            </button>
          </div>
        </section>

        {/* Output */}
        <section className="mock-output" aria-label="Generated output">
          <div className="mock-output-head">
            <span className="mock-output-title">
              Output <span className="mock-output-lang">{outputLang}</span>
            </span>
            <button
              type="button"
              className="btn btn-secondary btn-sm mock-copy"
              onClick={copy}
              disabled={!output}
            >
              {copied ? <Check size={15} aria-hidden="true" /> : <Copy size={15} aria-hidden="true" />}
              {copied ? 'Copied' : 'Copy'}
            </button>
          </div>
          <textarea
            className="mock-textarea"
            value={output}
            readOnly
            spellCheck={false}
            aria-label="Generated mock data"
            placeholder="Click Generate to produce mock data…"
          />
        </section>
      </div>
    </div>
  );
}
