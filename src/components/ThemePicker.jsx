import { useEffect, useRef, useState } from 'react';
import { Palette, Check } from 'lucide-react';
import { useShell } from '../main/store';
import { THEMES, DARK_THEMES, LIGHT_THEMES, CHARACTER_THEMES } from '../lib/themes/registry';
import { pickTheme } from '../lib/themes/settings';
import { applyTheme } from '../lib/themes/apply';
import { FONT_FAMILIES } from '../lib/editorAppearance';

function Swatch({ theme }) {
  const u = theme.ui;
  const e = theme.editor;
  return (
    <span className="swatch" style={{ background: u.bgPrimary, borderColor: u.border }}>
      <span style={{ background: u.textPrimary }} />
      <span style={{ background: u.accent }} />
      <span style={{ background: e.keyword }} />
      <span style={{ background: e.string }} />
    </span>
  );
}

const MODES = [
  { id: 'light', label: 'Light' },
  { id: 'dark', label: 'Dark' },
  { id: 'system', label: 'System' },
];

export default function ThemePicker() {
  const shell = useShell();
  const { themeSettings, setThemeSettings, activeThemeId, editorPrefs, setEditorPrefs } = shell;
  const [open, setOpen] = useState(false);
  const [themeTab, setThemeTab] = useState('standard');
  const ref = useRef(null);
  const currentRef = useRef(null);

  const activeIsCharacter = CHARACTER_THEMES.some((t) => t.id === activeThemeId);

  // When the popover opens, show the tab the active theme lives in.
  useEffect(() => {
    if (open) setThemeTab(activeIsCharacter ? 'characters' : 'standard');
  }, [open, activeIsCharacter]);

  // Scroll the selected theme into view whenever the list that shows it appears.
  useEffect(() => {
    if (open) currentRef.current?.scrollIntoView?.({ block: 'nearest' });
  }, [open, themeTab]);

  // Revert any live preview to the committed theme.
  const revert = () => applyTheme(activeThemeId);

  useEffect(() => {
    if (!open) return undefined;
    function onDown(e) {
      if (ref.current && !ref.current.contains(e.target)) {
        revert();
        setOpen(false);
      }
    }
    function onKey(e) {
      if (e.key === 'Escape') {
        revert();
        setOpen(false);
      }
    }
    document.addEventListener('mousedown', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDown);
      document.removeEventListener('keydown', onKey);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, activeThemeId]);

  function commit(id) {
    setThemeSettings((s) => pickTheme(s, id));
  }

  const setPref = (k, v) => setEditorPrefs((p) => ({ ...p, [k]: v }));

  function ThemeButton({ theme }) {
    const current = theme.id === activeThemeId;
    return (
      <button
        type="button"
        ref={current ? currentRef : undefined}
        className={`theme-option ${current ? 'current' : ''}`}
        onMouseEnter={() => applyTheme(theme.id)}
        onFocus={() => applyTheme(theme.id)}
        onMouseLeave={revert}
        onBlur={revert}
        onClick={() => {
          commit(theme.id);
          setOpen(false);
        }}
      >
        <Swatch theme={theme} />
        <span className="theme-name">{theme.name}</span>
        {current && <Check size={14} aria-hidden="true" />}
      </button>
    );
  }

  return (
    <div className="theme-picker" ref={ref}>
      <button
        type="button"
        className="icon-btn"
        aria-label="Themes & editor appearance"
        title="Themes & editor appearance"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
      >
        <Palette size={18} strokeWidth={1.75} aria-hidden="true" />
      </button>

      {open && (
        <div className="theme-popover" role="dialog" aria-label="Theme settings">
          <div className="tp-section">
            <div className="tp-heading">Mode</div>
            <div className="seg-group">
              {MODES.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  className={`seg ${themeSettings.mode === m.id ? 'active' : ''}`}
                  onClick={() => setThemeSettings((s) => ({ ...s, mode: m.id }))}
                >
                  {m.label}
                </button>
              ))}
            </div>
            {themeSettings.mode === 'system' && (
              <p className="tp-hint">System follows your OS light/dark. Choosing a theme below switches to it; your last light and dark picks are remembered.</p>
            )}
          </div>

          <div className="tp-section">
            <div className="seg-group">
              <button
                type="button"
                className={`seg ${themeTab === 'standard' ? 'active' : ''}`}
                onClick={() => setThemeTab('standard')}
              >
                Standard
              </button>
              <button
                type="button"
                className={`seg ${themeTab === 'characters' ? 'active' : ''}`}
                onClick={() => setThemeTab('characters')}
              >
                Characters
              </button>
            </div>
          </div>

          <div className="tp-section tp-scroll">
            {themeTab === 'standard' ? (
              <>
                <div className="tp-heading">Dark</div>
                {DARK_THEMES.map((t) => (
                  <ThemeButton key={t.id} theme={t} />
                ))}
                <div className="tp-heading">Light</div>
                {LIGHT_THEMES.map((t) => (
                  <ThemeButton key={t.id} theme={t} />
                ))}
              </>
            ) : (
              <>
                <p className="tp-hint">Super-hero &amp; villain themes — each adds animated header flair.</p>
                {CHARACTER_THEMES.map((t) => (
                  <ThemeButton key={t.id} theme={t} />
                ))}
              </>
            )}
          </div>

          <div className="tp-section">
            <div className="tp-heading">Editor</div>
            <label className="tp-row">
              <span>Font</span>
              <select value={editorPrefs.fontFamily} onChange={(e) => setPref('fontFamily', e.target.value)}>
                {FONT_FAMILIES.map((f) => (
                  <option key={f.id} value={f.id}>
                    {f.label}
                  </option>
                ))}
              </select>
            </label>
            <label className="tp-row">
              <span>Line height</span>
              <select value={editorPrefs.lineHeight} onChange={(e) => setPref('lineHeight', Number(e.target.value))}>
                <option value={1.3}>Compact</option>
                <option value={1.5}>Normal</option>
                <option value={1.8}>Relaxed</option>
              </select>
            </label>
            <label className="tp-check">
              <input type="checkbox" checked={editorPrefs.ligatures} onChange={(e) => setPref('ligatures', e.target.checked)} />
              <span>Ligatures</span>
            </label>
            <label className="tp-check">
              <input type="checkbox" checked={editorPrefs.lineNumbers} onChange={(e) => setPref('lineNumbers', e.target.checked)} />
              <span>Line numbers</span>
            </label>
            <label className="tp-check">
              <input type="checkbox" checked={editorPrefs.highlightActiveLine} onChange={(e) => setPref('highlightActiveLine', e.target.checked)} />
              <span>Highlight active line</span>
            </label>
            <label className="tp-check">
              <input type="checkbox" checked={editorPrefs.showWhitespace} onChange={(e) => setPref('showWhitespace', e.target.checked)} />
              <span>Show whitespace</span>
            </label>
            <label className="tp-check">
              <input type="checkbox" checked={editorPrefs.indentGuides} onChange={(e) => setPref('indentGuides', e.target.checked)} />
              <span>Indentation guides</span>
            </label>
          </div>
        </div>
      )}
    </div>
  );
}
