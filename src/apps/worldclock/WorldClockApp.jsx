import { useEffect, useMemo, useState } from 'react';
import { Clock, Plus, Trash2, Globe, Sun, Moon } from 'lucide-react';
import { usePersistedState } from '../../hooks/usePersistedState';
import { ALL, offsetLabel, cityLabel } from '../../lib/timezone';
import './WorldClockApp.css';

// Derive display fields for a zone at the instant `now`.
function describe(zone, now, hour12) {
  const parts = {};
  for (const part of new Intl.DateTimeFormat('en-US', {
    timeZone: zone,
    hour12: false,
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  }).formatToParts(now)) {
    parts[part.type] = part.value;
  }
  const h24 = parts.hour === '24' ? 0 : +parts.hour;

  const time = new Intl.DateTimeFormat(undefined, {
    timeZone: zone,
    hour12,
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  }).format(now);

  const dateText = new Intl.DateTimeFormat(undefined, {
    timeZone: zone,
    weekday: 'long',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(now);

  // Night roughly 19:00–06:00 local.
  const isNight = h24 >= 19 || h24 < 6;

  return {
    time,
    dateText,
    offset: offsetLabel(zone, now),
    isNight,
  };
}

export default function WorldClockApp() {
  const browserZone = Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC';

  // Default: the browser's own zone plus three anchors (deduped).
  const defaults = useMemo(() => {
    const base = [browserZone, 'America/New_York', 'Europe/London', 'Asia/Tokyo'];
    return [...new Set(base)];
  }, [browserZone]);

  const [zones, setZones] = usePersistedState('worldClockZones', defaults);
  const [hour12, setHour12] = usePersistedState('worldClockHour12', true);
  const [picker, setPicker] = useState('');
  const [now, setNow] = useState(() => new Date());

  // One interval ticking `now` every second; cleared on unmount.
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, []);

  const cards = useMemo(
    () =>
      zones.map((zone) => ({
        zone,
        city: cityLabel(zone),
        isLocal: zone === browserZone,
        ...describe(zone, now, hour12),
      })),
    [zones, now, hour12, browserZone]
  );

  const addZone = (value) => {
    const raw = value.trim();
    if (!raw) return;
    // Resolve case-insensitively so "utc" matches "UTC".
    const z = ALL.find((x) => x.toLowerCase() === raw.toLowerCase());
    if (!z) return;
    if (!zones.includes(z)) setZones((list) => [...list, z]);
    setPicker('');
  };

  const removeZone = (zone) => {
    setZones((list) => list.filter((z) => z !== zone));
  };

  return (
    <div className="tool-app">
      <div className="wc-scroll">
        <header className="wc-toolbar">
          <div className="wc-title">
            <Clock size={18} aria-hidden="true" />
            <span>World Clock</span>
          </div>

          <div className="wc-controls">
            <div
              className="wc-add"
              role="group"
              aria-label="Add a timezone"
            >
              <Globe size={16} aria-hidden="true" className="wc-add-icon" />
              <input
                type="text"
                className="wc-input"
                list="wc-zone-list"
                placeholder="Add a timezone…"
                aria-label="Search and add a timezone"
                value={picker}
                onChange={(e) => setPicker(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') addZone(picker);
                }}
              />
              <datalist id="wc-zone-list">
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
            </div>

            <button
              type="button"
              className="btn btn-secondary btn-sm wc-format-btn"
              onClick={() => setHour12((v) => !v)}
              aria-pressed={!hour12}
              title="Toggle 12-hour / 24-hour time"
            >
              {hour12 ? '12h' : '24h'}
            </button>
          </div>
        </header>

        {cards.length === 0 ? (
          <p className="wc-empty">No timezones yet. Add one above.</p>
        ) : (
          <ul className="wc-grid">
            {cards.map((c) => (
              <li
                key={c.zone}
                className={
                  'wc-card' +
                  (c.isLocal ? ' wc-card-local' : '') +
                  (c.isNight ? ' wc-night' : ' wc-day')
                }
              >
                <div className="wc-card-head">
                  <div className="wc-card-labels">
                    <span className="wc-city">{c.city}</span>
                    <span className="wc-zone-id">{c.zone}</span>
                  </div>
                  <div className="wc-card-head-right">
                    <span
                      className="wc-daynight"
                      title={c.isNight ? 'Night' : 'Day'}
                      aria-label={c.isNight ? 'Night' : 'Day'}
                    >
                      {c.isNight ? (
                        <Moon size={16} aria-hidden="true" />
                      ) : (
                        <Sun size={16} aria-hidden="true" />
                      )}
                    </span>
                    <button
                      type="button"
                      className="icon-btn wc-del"
                      onClick={() => removeZone(c.zone)}
                      aria-label={`Remove ${c.zone}`}
                      title={`Remove ${c.zone}`}
                    >
                      <Trash2 size={16} aria-hidden="true" />
                    </button>
                  </div>
                </div>

                <time className="wc-time">{c.time}</time>

                <div className="wc-meta">
                  <span className="wc-date">{c.dateText}</span>
                  <span className="wc-offset">{c.offset}</span>
                </div>

                {c.isLocal && <span className="wc-local-badge">Local</span>}
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
