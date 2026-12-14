import { useMemo, useState, useCallback } from 'react';
import { Droplet, Copy, Check, Contrast, Palette } from 'lucide-react';
import { usePersistedState } from '../../hooks/usePersistedState';
import {
  rgbToHex,
  rgbToHsl,
  hslToRgb,
  parseHex,
  parseColor,
  rgbString,
  hslString,
  contrastRatio,
} from '../../lib/color';
import './ColorApp.css';

/* ------------------------------ components -------------------------------- */

// A small button that copies `value` and briefly shows a check mark.
function CopyButton({ value, label }) {
  const [copied, setCopied] = useState(false);
  const copy = useCallback(() => {
    if (!value) return;
    const done = () => {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1100);
    };
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(value).then(done, done);
    } else {
      done();
    }
  }, [value]);
  return (
    <button
      type="button"
      className="btn btn-secondary btn-sm clr-copy"
      onClick={copy}
      aria-label={label || `Copy ${value}`}
      title={label || `Copy ${value}`}
    >
      {copied ? <Check size={14} aria-hidden="true" /> : <Copy size={14} aria-hidden="true" />}
      {copied ? 'Copied' : 'Copy'}
    </button>
  );
}

const DEFAULT_COLOR = '#4f93f7';
const DEFAULT_FG = '#1a1a1a';
const DEFAULT_BG = '#ffffff';

export default function ColorApp() {
  // The canonical current color is stored as a hex string.
  const [hex, setHex] = usePersistedState('colorCurrentHex', DEFAULT_COLOR);

  // Free-text field mirrors any accepted format; we keep it separate so the
  // user can type partial/invalid values without the hex jumping around.
  const [text, setText] = useState(DEFAULT_COLOR);
  const [textValid, setTextValid] = useState(true);

  const rgb = useMemo(() => parseHex(hex) || parseHex(DEFAULT_COLOR), [hex]);
  const hsl = useMemo(() => rgbToHsl(rgb), [rgb]);
  const canonHex = rgbToHex(rgb);

  // Apply a parsed rgb as the new current color.
  const applyRgb = useCallback(
    (next) => {
      const h = rgbToHex(next);
      setHex(h);
      setText(h);
      setTextValid(true);
    },
    [setHex]
  );

  const onSwatchInput = (e) => applyRgb(parseHex(e.target.value));

  const onTextChange = (e) => {
    const v = e.target.value;
    setText(v);
    const parsed = parseColor(v);
    if (parsed) {
      setHex(rgbToHex(parsed));
      setTextValid(true);
    } else {
      setTextValid(v.trim() === '' ? true : false);
    }
  };

  // Shades/tints: vary HSL lightness across a fixed set of stops.
  const stops = useMemo(() => {
    const ls = [95, 85, 75, 65, 55, 45, 35, 25, 15, 8];
    return ls.map((l) => {
      const c = hslToRgb({ h: hsl.h, s: hsl.s, l });
      return { l, hex: rgbToHex(c) };
    });
  }, [hsl.h, hsl.s]);

  /* ----------------------------- contrast ui ------------------------------ */

  const [fgText, setFgText] = usePersistedState('colorContrastFg', DEFAULT_FG);
  const [bgText, setBgText] = usePersistedState('colorContrastBg', DEFAULT_BG);

  const fgRgb = useMemo(() => parseColor(fgText), [fgText]);
  const bgRgb = useMemo(() => parseColor(bgText), [bgText]);

  const ratio = fgRgb && bgRgb ? contrastRatio(fgRgb, bgRgb) : null;
  const ratioLabel = ratio ? `${ratio.toFixed(2)}:1` : '—';

  const checks = ratio
    ? [
        { name: 'AA Normal', threshold: 4.5, pass: ratio >= 4.5 },
        { name: 'AAA Normal', threshold: 7, pass: ratio >= 7 },
        { name: 'AA Large', threshold: 3, pass: ratio >= 3 },
        { name: 'AAA Large', threshold: 4.5, pass: ratio >= 4.5 },
      ]
    : [];

  const previewStyle =
    fgRgb && bgRgb ? { color: rgbString(fgRgb), backgroundColor: rgbString(bgRgb) } : undefined;

  return (
    <div className="tool-app">
      <div className="clr-scroll">
        {/* -------------------------- Converter --------------------------- */}
        <section className="clr-panel" aria-label="Color converter">
          <div className="clr-panel-head">
            <Droplet size={16} aria-hidden="true" />
            <span>Converter</span>
          </div>

          <div className="clr-converter">
            <div
              className="clr-swatch-lg"
              style={{ backgroundColor: canonHex }}
              aria-label={`Current color ${canonHex}`}
            >
              <input
                type="color"
                className="clr-swatch-input"
                value={canonHex}
                onChange={onSwatchInput}
                aria-label="Pick a color"
                title="Pick a color"
              />
            </div>

            <div className="clr-converter-body">
              <label className="clr-field">
                <span className="clr-field-label">Color value</span>
                <input
                  type="text"
                  className={`clr-input clr-mono${textValid ? '' : ' clr-input-invalid'}`}
                  value={text}
                  onChange={onTextChange}
                  spellCheck={false}
                  autoCapitalize="off"
                  autoCorrect="off"
                  placeholder="#4f93f7, rgb(79,147,247), hsl(…)"
                  aria-label="Enter a hex, rgb() or hsl() color"
                  aria-invalid={!textValid}
                />
                {!textValid && (
                  <span className="clr-hint clr-hint-err">Unrecognized color value.</span>
                )}
              </label>

              <div className="clr-values">
                <div className="clr-value-row">
                  <span className="clr-value-tag">HEX</span>
                  <code className="clr-value-code clr-mono">{canonHex}</code>
                  <CopyButton value={canonHex} label={`Copy hex ${canonHex}`} />
                </div>
                <div className="clr-value-row">
                  <span className="clr-value-tag">RGB</span>
                  <code className="clr-value-code clr-mono">{rgbString(rgb)}</code>
                  <CopyButton value={rgbString(rgb)} label="Copy rgb value" />
                </div>
                <div className="clr-value-row">
                  <span className="clr-value-tag">HSL</span>
                  <code className="clr-value-code clr-mono">{hslString(hsl)}</code>
                  <CopyButton value={hslString(hsl)} label="Copy hsl value" />
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ------------------------ Shades / tints ------------------------ */}
        <section className="clr-panel" aria-label="Shades and tints">
          <div className="clr-panel-head">
            <Palette size={16} aria-hidden="true" />
            <span>Shades &amp; tints</span>
            <span className="clr-panel-hint">click a swatch to copy its hex</span>
          </div>

          <div className="clr-shades" role="list">
            {stops.map((s) => (
              <ShadeSwatch key={s.l} hex={s.hex} current={s.hex === canonHex} />
            ))}
          </div>
        </section>

        {/* ----------------------- Contrast checker ----------------------- */}
        <section className="clr-panel" aria-label="Contrast checker">
          <div className="clr-panel-head">
            <Contrast size={16} aria-hidden="true" />
            <span>Contrast checker</span>
          </div>

          <div className="clr-contrast">
            <div className="clr-contrast-fields">
              <ContrastField
                label="Foreground (text)"
                value={fgText}
                onChange={setFgText}
                rgb={fgRgb}
              />
              <ContrastField
                label="Background"
                value={bgText}
                onChange={setBgText}
                rgb={bgRgb}
              />
            </div>

            <div className="clr-preview" style={previewStyle}>
              {fgRgb && bgRgb ? (
                <>
                  <span className="clr-preview-big">Large text sample</span>
                  <span className="clr-preview-small">
                    The quick brown fox jumps over the lazy dog — normal body text.
                  </span>
                </>
              ) : (
                <span className="clr-preview-small">Enter two valid colors to preview.</span>
              )}
            </div>

            <div className="clr-ratio">
              <div className="clr-ratio-num" aria-live="polite">
                {ratioLabel}
                <span className="clr-ratio-cap">contrast ratio</span>
              </div>
              <div className="clr-badges">
                {checks.length === 0 ? (
                  <span className="clr-hint">No ratio available.</span>
                ) : (
                  checks.map((c) => (
                    <span
                      key={c.name}
                      className={`clr-badge ${c.pass ? 'clr-badge-pass' : 'clr-badge-fail'}`}
                    >
                      {c.pass ? (
                        <Check size={13} aria-hidden="true" />
                      ) : (
                        <span aria-hidden="true" className="clr-badge-x">
                          ✕
                        </span>
                      )}
                      {c.name}
                      <span className="clr-badge-note">
                        {c.pass ? 'Pass' : 'Fail'} ({c.threshold})
                      </span>
                    </span>
                  ))
                )}
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}

// A single shade swatch that copies its hex on click.
function ShadeSwatch({ hex, current }) {
  const [copied, setCopied] = useState(false);
  const copy = () => {
    const done = () => {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1000);
    };
    if (navigator.clipboard?.writeText) navigator.clipboard.writeText(hex).then(done, done);
    else done();
  };
  return (
    <button
      type="button"
      role="listitem"
      className={`clr-shade${current ? ' clr-shade-current' : ''}`}
      style={{ backgroundColor: hex }}
      onClick={copy}
      aria-label={`Copy ${hex}`}
      title={`${hex} — click to copy`}
    >
      <span className="clr-shade-label">{copied ? 'Copied' : hex}</span>
    </button>
  );
}

// A labeled color field combining a native swatch + text input.
function ContrastField({ label, value, onChange, rgb }) {
  const valid = rgb != null || value.trim() === '';
  const swatchHex = rgb ? rgbToHex(rgb) : '#000000';
  return (
    <label className="clr-field">
      <span className="clr-field-label">{label}</span>
      <div className="clr-field-combo">
        <input
          type="color"
          className="clr-combo-swatch"
          value={swatchHex}
          onChange={(e) => onChange(e.target.value)}
          aria-label={`${label} swatch`}
        />
        <input
          type="text"
          className={`clr-input clr-mono${valid ? '' : ' clr-input-invalid'}`}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          spellCheck={false}
          autoCapitalize="off"
          autoCorrect="off"
          aria-label={`${label} value`}
          aria-invalid={!valid}
        />
      </div>
    </label>
  );
}
