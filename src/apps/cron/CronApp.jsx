import { useMemo } from 'react';
import { AlarmClock, AlertCircle, CheckCircle2, Clock, Calendar } from 'lucide-react';
import { usePersistedState } from '../../hooks/usePersistedState';
import {
  MONTH_NAMES,
  DAY_NAMES,
  FIELDS,
  parseCron,
  describeCron,
  describeParts,
  nextRuns,
} from '../../lib/cron';
import './CronApp.css';

const PRESETS = [
  { label: 'Every minute', expr: '* * * * *' },
  { label: 'Hourly', expr: '0 * * * *' },
  { label: 'Daily at 9am', expr: '0 9 * * *' },
  { label: 'Weekdays', expr: '0 9 * * 1-5' },
  { label: 'Monthly', expr: '0 0 1 * *' },
];

function formatRun(date) {
  return date.toLocaleString(undefined, {
    weekday: 'short',
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

// ── Component ───────────────────────────────────────────────────────────────
export default function CronApp() {
  const [expr, setExpr] = usePersistedState('cronExpression', '*/5 * * * *');

  const parsed = useMemo(() => parseCron(expr), [expr]);

  const description = useMemo(
    () => (parsed.fields ? describeCron(parsed.fields) : null),
    [parsed]
  );

  const runs = useMemo(
    () => (parsed.fields ? nextRuns(parsed.fields, new Date(), 5) : []),
    [parsed]
  );

  const tokens = expr.trim().split(/\s+/).filter(Boolean);

  return (
    <div className="tool-app">
      <div className="cron-scroll">
        <header className="cron-header">
          <AlarmClock size={20} aria-hidden="true" className="cron-header-icon" />
          <div>
            <h2 className="cron-title">Cron Expression Explainer</h2>
            <p className="cron-subtitle">
              Decode a standard 5-field cron schedule into plain English and upcoming run times.
            </p>
          </div>
        </header>

        <section className="cron-input-section" aria-label="Cron expression">
          <label className="cron-field-label" htmlFor="cron-expr">
            Expression
          </label>
          <input
            id="cron-expr"
            type="text"
            className="cron-input"
            value={expr}
            spellCheck={false}
            autoComplete="off"
            autoCapitalize="off"
            autoCorrect="off"
            placeholder="*/5 * * * *"
            aria-label="Cron expression"
            aria-invalid={parsed.error ? 'true' : 'false'}
            onChange={(e) => setExpr(e.target.value)}
          />
          <p className="cron-legend" aria-hidden="true">
            <span>minute</span>
            <span>hour</span>
            <span>day-of-month</span>
            <span>month</span>
            <span>day-of-week</span>
          </p>
        </section>

        <section className="cron-presets" aria-label="Preset examples">
          {PRESETS.map((p) => (
            <button
              key={p.expr}
              type="button"
              className={`btn btn-secondary btn-sm cron-preset${
                expr.trim() === p.expr ? ' cron-preset-active' : ''
              }`}
              onClick={() => setExpr(p.expr)}
              title={p.expr}
            >
              {p.label}
            </button>
          ))}
        </section>

        {parsed.error ? (
          <div className="cron-error" role="alert">
            <AlertCircle size={18} aria-hidden="true" />
            <span>{parsed.error}</span>
          </div>
        ) : (
          <>
            <div className="cron-description" role="status">
              <CheckCircle2 size={18} aria-hidden="true" className="cron-description-icon" />
              <p>{description}</p>
            </div>

            <section className="cron-breakdown" aria-label="Field breakdown">
              <h3 className="cron-section-title">
                <Calendar size={15} aria-hidden="true" />
                Field breakdown
              </h3>
              <ul className="cron-fields">
                {FIELDS.map((meta, i) => {
                  const f = parsed.fields[meta.key];
                  const fmt =
                    meta.key === 'month'
                      ? (v) => MONTH_NAMES[v - 1]
                      : meta.key === 'dow'
                        ? (v) => DAY_NAMES[v]
                        : (v) => String(v);
                  const unit =
                    meta.key === 'minute'
                      ? 'minute'
                      : meta.key === 'hour'
                        ? 'hour'
                        : meta.key === 'month'
                          ? 'month'
                          : 'day';
                  return (
                    <li key={meta.key} className="cron-field-row">
                      <code className="cron-field-token">{tokens[i]}</code>
                      <span className="cron-field-name">{meta.label}</span>
                      <span className="cron-field-desc">
                        {describeParts(f.parts, fmt, unit)}
                      </span>
                    </li>
                  );
                })}
              </ul>
            </section>

            <section className="cron-runs" aria-label="Next run times">
              <h3 className="cron-section-title">
                <Clock size={15} aria-hidden="true" />
                Next 5 run times
              </h3>
              {runs.length === 0 ? (
                <p className="cron-empty">
                  No upcoming run times found within the search window (~5 years).
                </p>
              ) : (
                <ol className="cron-run-list">
                  {runs.map((r) => (
                    <li key={r.getTime()} className="cron-run-item">
                      {formatRun(r)}
                    </li>
                  ))}
                </ol>
              )}
            </section>
          </>
        )}
      </div>
    </div>
  );
}
