import { useMemo, useState } from 'react';
import { Globe, Plus, Trash2, Clock } from 'lucide-react';
import { usePersistedState } from '../../hooks/usePersistedState';
import {
  ALL,
  wallTimeToInstant,
  offsetLabel,
  cityLabel,
} from '../../lib/timezone';
import './TimezoneApp.css';

const DEFAULT_TARGETS = [
  'America/New_York',
  'Europe/London',
  'Asia/Kolkata',
  'Asia/Tokyo',
];

// Pad a number to 2 digits for input values.
const pad2 = (n) => String(n).padStart(2, '0');

// Current wall-clock date/time strings for the given zone's "now".
function nowFields() {
  const now = new Date();
  return {
    date: `${now.getFullYear()}-${pad2(now.getMonth() + 1)}-${pad2(now.getDate())}`,
    time: `${pad2(now.getHours())}:${pad2(now.getMinutes())}`,
  };
}

export default function TimezoneApp() {
  const browserZone = Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC';

  const initial = nowFields();
  const [date, setDate] = useState(initial.date);
  const [time, setTime] = useState(initial.time);
  const [baseZone, setBaseZone] = useState(browserZone);

  const [targets, setTargets] = usePersistedState('timezoneTargets', DEFAULT_TARGETS);
  const [picker, setPicker] = useState('');

  const resetToNow = () => {
    const n = nowFields();
    setDate(n.date);
    setTime(n.time);
  };

  // Parse inputs into {y,mo,d,h,mi} and build the instant in the base zone.
  const instant = useMemo(() => {
    const [y, mo, d] = date.split('-').map(Number);
    const [h, mi] = time.split(':').map(Number);
    if (
      !Number.isFinite(y) ||
      !Number.isFinite(mo) ||
      !Number.isFinite(d) ||
      !Number.isFinite(h) ||
      !Number.isFinite(mi)
    ) {
      return null;
    }
    return wallTimeToInstant({ y, mo, d, h, mi }, baseZone);
  }, [date, time, baseZone]);

  const baseOffset = useMemo(
    () => (instant ? offsetLabel(baseZone, instant) : ''),
    [instant, baseZone]
  );

  const rows = useMemo(() => {
    if (!instant) return [];
    return targets.map((zone) => {
      const formatted = new Intl.DateTimeFormat(undefined, {
        timeZone: zone,
        weekday: 'short',
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: 'numeric',
        minute: '2-digit',
      }).format(instant);
      return {
        zone,
        city: cityLabel(zone),
        text: `${formatted} (${offsetLabel(zone, instant)})`,
      };
    });
  }, [instant, targets]);

  const addZone = (zone) => {
    const raw = zone.trim();
    if (!raw) return;
    // Resolve case-insensitively so "utc" matches "UTC".
    const z = ALL.find((x) => x.toLowerCase() === raw.toLowerCase());
    if (!z) return;
    if (targets.includes(z)) {
      setPicker('');
      return;
    }
    setTargets((t) => [...t, z]);
    setPicker('');
  };

  const removeZone = (zone) => {
    setTargets((t) => t.filter((z) => z !== zone));
  };

  return (
    <div className="tool-app">
      <div className="tz-scroll">
        <section className="tz-base" aria-label="Base time">
          <div className="tz-base-head">
            <Clock size={16} aria-hidden="true" />
            <span>Base time</span>
          </div>

          <div className="tz-base-controls">
            <label className="tz-field">
              <span className="tz-field-label">Date</span>
              <input
                type="date"
                className="tz-input"
                value={date}
                onChange={(e) => setDate(e.target.value)}
              />
            </label>

            <label className="tz-field">
              <span className="tz-field-label">Time</span>
              <input
                type="time"
                className="tz-input"
                value={time}
                onChange={(e) => setTime(e.target.value)}
              />
            </label>

            <label className="tz-field tz-field-grow">
              <span className="tz-field-label">Base timezone</span>
              <select
                className="tz-input"
                value={baseZone}
                onChange={(e) => setBaseZone(e.target.value)}
              >
                {!ALL.includes(baseZone) && <option value={baseZone}>{baseZone}</option>}
                {ALL.map((z) => (
                  <option key={z} value={z}>
                    {cityLabel(z)} — {z}
                  </option>
                ))}
              </select>
            </label>

            <button type="button" className="btn btn-secondary tz-now-btn" onClick={resetToNow}>
              <Clock size={15} aria-hidden="true" />
              Now
            </button>
          </div>

          <p className="tz-base-meta">
            Interpreting wall-clock time in <strong>{cityLabel(baseZone)}</strong>
            {baseOffset && <> ({baseOffset})</>}.
          </p>
        </section>

        <section className="tz-add" aria-label="Add timezone">
          <Globe size={16} aria-hidden="true" className="tz-add-icon" />
          <input
            type="text"
            className="tz-input tz-add-input"
            list="tz-zone-list"
            placeholder="Add a timezone…"
            aria-label="Search and add a timezone"
            value={picker}
            onChange={(e) => setPicker(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') addZone(picker);
            }}
          />
          <datalist id="tz-zone-list">
            {ALL.map((z) => (
              <option key={z} value={z}>
                {cityLabel(z)}
              </option>
            ))}
          </datalist>
          <button
            type="button"
            className="btn btn-primary btn-sm"
            onClick={() => addZone(picker)}
            disabled={!picker.trim()}
          >
            <Plus size={15} aria-hidden="true" />
            Add
          </button>
        </section>

        <ul className="tz-list">
          {rows.length === 0 && (
            <li className="tz-empty">
              {instant ? 'No target timezones yet. Add one above.' : 'Enter a valid date and time.'}
            </li>
          )}
          {rows.map((row) => (
            <li key={row.zone} className="tz-row">
              <div className="tz-row-main">
                <span className="tz-row-city">{row.city}</span>
                <span className="tz-row-id">{row.zone}</span>
              </div>
              <span className="tz-row-time">{row.text}</span>
              <button
                type="button"
                className="icon-btn tz-row-del"
                onClick={() => removeZone(row.zone)}
                aria-label={`Remove ${row.zone}`}
                title={`Remove ${row.zone}`}
              >
                <Trash2 size={16} aria-hidden="true" />
              </button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
