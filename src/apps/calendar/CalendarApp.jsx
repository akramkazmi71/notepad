import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Plus,
  Trash2,
  CalendarDays,
} from 'lucide-react';
import { usePersistedState } from '../../hooks/usePersistedState';
import { holidayName } from './indiaHolidays';
import { HOLIDAYS_URL, parseHolidaysICS } from './holidaysSource';
import './CalendarApp.css';

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const WEEKDAYS_MINI = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];
const MONTHS = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

// Stable local date key: YYYY-MM-DD built from local y/m/d (NOT toISOString/UTC).
function dateKey(year, month, day) {
  const mm = String(month + 1).padStart(2, '0');
  const dd = String(day).padStart(2, '0');
  return `${year}-${mm}-${dd}`;
}

function keyFromDate(d) {
  return dateKey(d.getFullYear(), d.getMonth(), d.getDate());
}

function fullDateLabel(year, month, day) {
  const d = new Date(year, month, day);
  return d.toLocaleDateString(undefined, {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
}

// Cells for a month grid: leading blanks + day numbers + trailing blanks.
function monthCells(year, month) {
  const firstWeekday = new Date(year, month, 1).getDay(); // 0 = Sun
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const cells = [];
  for (let i = 0; i < firstWeekday; i += 1) cells.push(null);
  for (let day = 1; day <= daysInMonth; day += 1) cells.push(day);
  while (cells.length % 7 !== 0) cells.push(null);
  return cells;
}

function makeId() {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

function sortReminders(list) {
  return [...list].sort((a, b) => {
    if (a.time && b.time) return a.time.localeCompare(b.time);
    if (a.time) return -1;
    if (b.time) return 1;
    return 0;
  });
}

// One compact month used inside the year view.
function MiniMonth({ year, month, todayKey, selectedKey, reminders, getHoliday, onPick }) {
  const cells = useMemo(() => monthCells(year, month), [year, month]);
  return (
    <div className="cal-mini">
      <div className="cal-mini-title">{MONTHS[month]}</div>
      <div className="cal-mini-weekdays">
        {WEEKDAYS_MINI.map((w, i) => (
          <span key={i} className="cal-mini-weekday">
            {w}
          </span>
        ))}
      </div>
      <div className="cal-mini-days">
        {cells.map((day, idx) => {
          if (day === null) return <span key={`b-${idx}`} className="cal-mini-blank" />;
          const key = dateKey(year, month, day);
          const isToday = key === todayKey;
          const isSelected = key === selectedKey;
          const hasReminders = (reminders[key] || []).length > 0;
          const isHoliday = Boolean(getHoliday(year, month, day));
          const cls = ['cal-mini-day'];
          if (isToday) cls.push('cal-mini-today');
          if (isSelected) cls.push('cal-mini-selected');
          if (isHoliday) cls.push('cal-mini-holiday');
          return (
            <button
              key={key}
              type="button"
              className={cls.join(' ')}
              onClick={() => onPick(year, month, day)}
              aria-label={fullDateLabel(year, month, day)}
              aria-current={isToday ? 'date' : undefined}
            >
              {day}
              {hasReminders && <span className="cal-mini-dot" aria-hidden="true" />}
            </button>
          );
        })}
      </div>
    </div>
  );
}

export default function CalendarApp() {
  const today = new Date();
  const todayKey = keyFromDate(today);

  const [mode, setMode] = usePersistedState('calendarViewMode', 'year'); // 'month' | 'year'
  const [view, setView] = useState({
    year: today.getFullYear(),
    month: today.getMonth(),
  });
  const [selectedKey, setSelectedKey] = useState(todayKey);

  const [reminders, setReminders] = usePersistedState('calendarReminders', {});

  // Fetched Indian holidays (full festival list), cached in localStorage; the
  // fixed-date list is the offline fallback. Keyed 'YYYY-MM-DD' → name.
  const [fetchedHolidays, setFetchedHolidays] = usePersistedState('calendarHolidays', {});

  useEffect(() => {
    if (typeof fetch !== 'function') return undefined;
    let cancelled = false;
    fetch(HOLIDAYS_URL)
      .then((r) => (r.ok ? r.text() : Promise.reject(new Error('unavailable'))))
      .then((text) => {
        const map = parseHolidaysICS(text);
        if (!cancelled && Object.keys(map).length) setFetchedHolidays(map);
      })
      .catch(() => {
        /* offline / unavailable — fixed-date holidays remain */
      });
    return () => {
      cancelled = true;
    };
  }, [setFetchedHolidays]);

  // Holiday for a date: the fetched festival list first, else the fixed-date
  // national holidays (which work for any year, offline).
  const getHoliday = useCallback(
    (year, month, day) => fetchedHolidays[dateKey(year, month, day)] || holidayName(month, day),
    [fetchedHolidays]
  );

  const [draftText, setDraftText] = useState('');
  const [draftTime, setDraftTime] = useState('');

  const grid = useMemo(() => monthCells(view.year, view.month), [view]);

  const selectedReminders = useMemo(
    () => sortReminders(reminders[selectedKey] || []),
    [reminders, selectedKey]
  );

  const [selY, selM, selD] = selectedKey.split('-').map(Number);
  const selectedLabel = fullDateLabel(selY, selM - 1, selD);
  const selectedHoliday = getHoliday(selY, selM - 1, selD);

  function goPrev() {
    if (mode === 'year') {
      setView((v) => ({ ...v, year: v.year - 1 }));
      return;
    }
    setView((v) => {
      const m = v.month - 1;
      return m < 0 ? { year: v.year - 1, month: 11 } : { year: v.year, month: m };
    });
  }

  function goNext() {
    if (mode === 'year') {
      setView((v) => ({ ...v, year: v.year + 1 }));
      return;
    }
    setView((v) => {
      const m = v.month + 1;
      return m > 11 ? { year: v.year + 1, month: 0 } : { year: v.year, month: m };
    });
  }

  function goToday() {
    setView({ year: today.getFullYear(), month: today.getMonth() });
    setSelectedKey(todayKey);
  }

  function selectDay(day) {
    setSelectedKey(dateKey(view.year, view.month, day));
  }

  // From the year view: select a date and drop into its month.
  function pickFromYear(year, month, day) {
    setSelectedKey(dateKey(year, month, day));
    setView({ year, month });
    setMode('month');
  }

  function addReminder() {
    const text = draftText.trim();
    if (!text) return;
    const entry = { id: makeId(), text };
    if (draftTime) entry.time = draftTime;
    setReminders((prev) => {
      const existing = prev[selectedKey] || [];
      return { ...prev, [selectedKey]: [...existing, entry] };
    });
    setDraftText('');
    setDraftTime('');
  }

  function removeReminder(id) {
    setReminders((prev) => {
      const existing = prev[selectedKey] || [];
      const next = existing.filter((r) => r.id !== id);
      const copy = { ...prev };
      if (next.length) copy[selectedKey] = next;
      else delete copy[selectedKey];
      return copy;
    });
  }

  function onInputKeyDown(e) {
    if (e.key === 'Enter') {
      e.preventDefault();
      addReminder();
    }
  }

  const headerTitle = mode === 'year' ? `${view.year}` : `${MONTHS[view.month]} ${view.year}`;

  return (
    <div className="tool-app">
      <div className="cal-layout">
        <section className="cal-grid-panel" aria-label="Calendar">
          <header className="cal-header">
            <h2 className="cal-title">
              <CalendarDays size={18} aria-hidden="true" />
              {headerTitle}
            </h2>
            <div className="cal-header-controls">
              <div className="cal-segmented" role="tablist" aria-label="Calendar view">
                <button
                  type="button"
                  role="tab"
                  aria-selected={mode === 'month'}
                  className={`cal-seg-btn ${mode === 'month' ? 'cal-seg-active' : ''}`}
                  onClick={() => setMode('month')}
                >
                  Month
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={mode === 'year'}
                  className={`cal-seg-btn ${mode === 'year' ? 'cal-seg-active' : ''}`}
                  onClick={() => setMode('year')}
                >
                  Year
                </button>
              </div>
              <div className="cal-nav">
                <button
                  type="button"
                  className="icon-btn"
                  onClick={goPrev}
                  aria-label={mode === 'year' ? 'Previous year' : 'Previous month'}
                >
                  <ChevronLeft size={18} aria-hidden="true" />
                </button>
                <button type="button" className="btn btn-secondary btn-sm" onClick={goToday}>
                  Today
                </button>
                <button
                  type="button"
                  className="icon-btn"
                  onClick={goNext}
                  aria-label={mode === 'year' ? 'Next year' : 'Next month'}
                >
                  <ChevronRight size={18} aria-hidden="true" />
                </button>
              </div>
            </div>
          </header>

          {mode === 'month' ? (
            <>
              <div className="cal-weekdays" role="row">
                {WEEKDAYS.map((w) => (
                  <div key={w} className="cal-weekday" role="columnheader">
                    {w}
                  </div>
                ))}
              </div>

              <div className="cal-days" role="grid">
                {grid.map((day, idx) => {
                  if (day === null) {
                    return <div key={`blank-${idx}`} className="cal-cell cal-cell-blank" />;
                  }
                  const key = dateKey(view.year, view.month, day);
                  const isToday = key === todayKey;
                  const isSelected = key === selectedKey;
                  const hasReminders = (reminders[key] || []).length > 0;
                  const holiday = getHoliday(view.year, view.month, day);
                  const classes = ['cal-cell', 'cal-day'];
                  if (isToday) classes.push('cal-day-today');
                  if (isSelected) classes.push('cal-day-selected');
                  if (holiday) classes.push('cal-day-holiday');
                  return (
                    <button
                      key={key}
                      type="button"
                      className={classes.join(' ')}
                      onClick={() => selectDay(day)}
                      aria-label={
                        holiday
                          ? `${fullDateLabel(view.year, view.month, day)} — ${holiday}`
                          : fullDateLabel(view.year, view.month, day)
                      }
                      aria-pressed={isSelected}
                      aria-current={isToday ? 'date' : undefined}
                      title={holiday || undefined}
                    >
                      <span className="cal-day-num">{day}</span>
                      {holiday && <span className="cal-day-holiday-name">{holiday}</span>}
                      {hasReminders && <span className="cal-day-dot" aria-hidden="true" />}
                    </button>
                  );
                })}
              </div>
            </>
          ) : (
            <div className="cal-year">
              {MONTHS.map((_, m) => (
                <MiniMonth
                  key={m}
                  year={view.year}
                  month={m}
                  todayKey={todayKey}
                  selectedKey={selectedKey}
                  reminders={reminders}
                  getHoliday={getHoliday}
                  onPick={pickFromYear}
                />
              ))}
            </div>
          )}
        </section>

        <aside className="cal-details" aria-label="Selected date details">
          <h3 className="cal-details-date">{selectedLabel}</h3>
          {selectedHoliday && <p className="cal-details-holiday">🇮🇳 {selectedHoliday}</p>}

          <div className="cal-add">
            <input
              type="text"
              className="cal-input cal-input-text"
              placeholder="Add a reminder..."
              value={draftText}
              onChange={(e) => setDraftText(e.target.value)}
              onKeyDown={onInputKeyDown}
              aria-label="Reminder text"
            />
            <input
              type="time"
              className="cal-input cal-input-time"
              value={draftTime}
              onChange={(e) => setDraftTime(e.target.value)}
              onKeyDown={onInputKeyDown}
              aria-label="Reminder time (optional)"
            />
            <button
              type="button"
              className="btn btn-primary btn-sm cal-add-btn"
              onClick={addReminder}
              disabled={!draftText.trim()}
              aria-label="Add reminder"
            >
              <Plus size={16} aria-hidden="true" />
              Add
            </button>
          </div>

          {selectedReminders.length === 0 ? (
            <p className="cal-empty">No reminders for this day.</p>
          ) : (
            <ul className="cal-reminders">
              {selectedReminders.map((r) => (
                <li key={r.id} className="cal-reminder">
                  {r.time && <span className="cal-reminder-time">{r.time}</span>}
                  <span className="cal-reminder-text">{r.text}</span>
                  <button
                    type="button"
                    className="icon-btn icon-btn-sm cal-reminder-del"
                    onClick={() => removeReminder(r.id)}
                    aria-label={`Delete reminder: ${r.text}`}
                  >
                    <Trash2 size={15} aria-hidden="true" />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </aside>
      </div>
    </div>
  );
}
