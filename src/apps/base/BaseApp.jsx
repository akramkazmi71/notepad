import { useState, useMemo } from 'react';
import { Calculator, Copy, Check, Binary, HardDrive } from 'lucide-react';
import { usePersistedState } from '../../hooks/usePersistedState';
import {
  BASES,
  parseField,
  formatField,
  groupBinary,
  storedToValue,
  DECIMAL_UNITS,
  BINARY_UNITS,
  ALL_UNITS,
  fmtNum,
} from '../../lib/numberBase';
import './BaseApp.css';

export default function BaseApp() {
  const [stored, setStored] = usePersistedState('baseDecimalValue', '0');

  // Canonical value shared by all four fields.
  const [value, setValue] = useState(() => storedToValue(stored));
  // The field currently being edited keeps its raw text (and any error);
  // every other field is rendered from `value`.
  const [active, setActive] = useState({ id: null, text: '', error: null });
  const [copied, setCopied] = useState(null);

  const displayFor = (b) =>
    active.id === b.id ? active.text : formatField(value, b);

  const handleChange = (b, text) => {
    const parsed = parseField(text, b);
    if (parsed.empty) {
      setValue(null);
      setStored('');
      setActive({ id: b.id, text, error: null });
    } else if (parsed.error) {
      // Keep the last valid value; just flag this field.
      setActive({ id: b.id, text, error: parsed.error });
    } else {
      setValue(parsed.value);
      setStored(parsed.value.toString());
      setActive({ id: b.id, text, error: null });
    }
  };

  // On blur, drop the draft so the field snaps to the canonical format.
  const handleBlur = () => setActive({ id: null, text: '', error: null });

  const copy = async (text, key) => {
    if (!text) return;
    try {
      await navigator.clipboard.writeText(text);
      setCopied(key);
      setTimeout(() => setCopied((c) => (c === key ? null : c)), 1200);
    } catch {
      /* clipboard unavailable — ignore */
    }
  };

  // Derived read-outs for the current value.
  const info = useMemo(() => {
    if (value === null) return null;
    const abs = value < 0n ? -value : value;
    const binAbs = abs.toString(2);
    const bitLength = abs === 0n ? 1 : binAbs.length;
    return {
      bitLength,
      grouped: groupBinary((value < 0n ? '-' : '') + binAbs),
      negative: value < 0n,
    };
  }, [value]);

  // --- Byte converter state ---
  const [byteInput, setByteInput] = useState('1048576');
  const [revVal, setRevVal] = useState('1');
  const [revUnit, setRevUnit] = useState('MiB');

  const bytes = useMemo(() => {
    const cleaned = byteInput.replace(/[\s_,]/g, '');
    if (cleaned === '') return null;
    const n = Number(cleaned);
    return Number.isFinite(n) && n >= 0 ? n : NaN;
  }, [byteInput]);

  const reverseBytes = useMemo(() => {
    const cleaned = revVal.replace(/[\s_,]/g, '');
    if (cleaned === '') return null;
    const n = Number(cleaned);
    if (!Number.isFinite(n) || n < 0) return NaN;
    const mult = ALL_UNITS.find((u) => u[0] === revUnit)?.[1] ?? 1;
    return n * mult;
  }, [revVal, revUnit]);

  return (
    <div className="tool-app">
      <div className="base-scroll">
        {/* ---------------- Number base converter ---------------- */}
        <section className="base-card" aria-labelledby="base-num-head">
          <h2 className="base-head" id="base-num-head">
            <Calculator size={16} aria-hidden="true" />
            Number base converter
          </h2>
          <p className="base-note">
            Edit any field to update the rest. Prefixes (0x, 0o, 0b), spaces and
            underscores are accepted. Non-negative integers, plus optional leading
            minus for negatives. Powered by BigInt, so large integers stay exact.
          </p>

          <div className="base-fields">
            {BASES.map((b) => {
              const text = displayFor(b);
              const err = active.id === b.id ? active.error : null;
              const fieldId = `base-field-${b.id}`;
              return (
                <div className="base-field" key={b.id}>
                  <label className="base-field-label" htmlFor={fieldId}>
                    {b.label}
                    <span className="base-field-hint">{b.hint}</span>
                  </label>
                  <div className="base-field-row">
                    <input
                      id={fieldId}
                      type="text"
                      inputMode={b.id === 'dec' ? 'numeric' : 'text'}
                      autoComplete="off"
                      spellCheck="false"
                      className={`base-input${err ? ' base-input-error' : ''}`}
                      value={text}
                      placeholder={`Enter ${b.label.toLowerCase()}…`}
                      aria-invalid={err ? 'true' : undefined}
                      aria-describedby={err ? `${fieldId}-err` : undefined}
                      onChange={(e) => handleChange(b, e.target.value)}
                      onBlur={handleBlur}
                    />
                    <button
                      type="button"
                      className="icon-btn base-copy"
                      onClick={() => copy(text, b.id)}
                      disabled={!text}
                      aria-label={`Copy ${b.label} value`}
                      title={`Copy ${b.label} value`}
                    >
                      {copied === b.id ? (
                        <Check size={16} aria-hidden="true" />
                      ) : (
                        <Copy size={16} aria-hidden="true" />
                      )}
                    </button>
                  </div>
                  {err && (
                    <p className="base-error" id={`${fieldId}-err`} role="alert">
                      {err}
                    </p>
                  )}
                </div>
              );
            })}
          </div>

          <div className="base-readout">
            {info ? (
              <>
                <div className="base-readout-row">
                  <span className="base-readout-label">Bit length</span>
                  <span className="base-readout-value">{info.bitLength} bits</span>
                </div>
                <div className="base-readout-row base-readout-col">
                  <span className="base-readout-label">
                    <Binary size={13} aria-hidden="true" /> Binary (8-bit groups)
                  </span>
                  <code className="base-binary">{info.grouped}</code>
                </div>
              </>
            ) : (
              <p className="base-readout-empty">Enter a value to see its breakdown.</p>
            )}
          </div>
        </section>

        {/* ---------------- Byte-size converter ---------------- */}
        <section className="base-card" aria-labelledby="base-byte-head">
          <h2 className="base-head" id="base-byte-head">
            <HardDrive size={16} aria-hidden="true" />
            Byte-size converter
          </h2>
          <p className="base-note">
            Decimal units use 1000 (KB, MB…); binary units use 1024 (KiB, MiB…).
          </p>

          <div className="base-byte-grid">
            <div className="base-byte-in">
              <label className="base-field-label" htmlFor="base-bytes">
                Bytes
              </label>
              <input
                id="base-bytes"
                type="text"
                inputMode="numeric"
                autoComplete="off"
                className={`base-input${Number.isNaN(bytes) ? ' base-input-error' : ''}`}
                value={byteInput}
                placeholder="e.g. 1048576"
                onChange={(e) => setByteInput(e.target.value)}
              />
              {Number.isNaN(bytes) && (
                <p className="base-error" role="alert">
                  Enter a non-negative number
                </p>
              )}
            </div>

            <div className="base-unit-tables">
              <div className="base-unit-table">
                <div className="base-unit-caption">Decimal (1000)</div>
                {DECIMAL_UNITS.map(([name, div]) => (
                  <div className="base-unit-row" key={name}>
                    <span className="base-unit-name">{name}</span>
                    <span className="base-unit-val">
                      {bytes === null || Number.isNaN(bytes)
                        ? '—'
                        : fmtNum(bytes / div)}
                    </span>
                  </div>
                ))}
              </div>
              <div className="base-unit-table">
                <div className="base-unit-caption">Binary (1024)</div>
                {BINARY_UNITS.map(([name, div]) => (
                  <div className="base-unit-row" key={name}>
                    <span className="base-unit-name">{name}</span>
                    <span className="base-unit-val">
                      {bytes === null || Number.isNaN(bytes)
                        ? '—'
                        : fmtNum(bytes / div)}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="base-reverse">
            <span className="base-field-label">Reverse → bytes</span>
            <div className="base-reverse-row">
              <input
                type="text"
                inputMode="decimal"
                autoComplete="off"
                className={`base-input${Number.isNaN(reverseBytes) ? ' base-input-error' : ''}`}
                value={revVal}
                placeholder="Amount"
                aria-label="Amount to convert to bytes"
                onChange={(e) => setRevVal(e.target.value)}
              />
              <select
                className="base-input base-select"
                value={revUnit}
                aria-label="Unit"
                onChange={(e) => setRevUnit(e.target.value)}
              >
                {ALL_UNITS.map(([name]) => (
                  <option key={name} value={name}>
                    {name}
                  </option>
                ))}
              </select>
              <span className="base-reverse-eq" aria-hidden="true">
                =
              </span>
              <output className="base-reverse-out">
                {reverseBytes === null
                  ? '—'
                  : Number.isNaN(reverseBytes)
                    ? 'invalid'
                    : `${fmtNum(reverseBytes)} bytes`}
              </output>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
