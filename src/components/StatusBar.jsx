import { Check, Loader2, Minus, Plus, Eye } from 'lucide-react';
import { LANGUAGES } from '../lib/language';

export default function StatusBar({
  saveStatus,
  cursor,
  words,
  chars,
  langOverride,
  effectiveLang,
  onLangChange,
  fontSize,
  onFontSize,
  isMarkdown,
  previewOpen,
  onTogglePreview,
}) {
  return (
    <footer className="status-bar">
      <div className="status-left">
        <span className="status-save">
          {saveStatus === 'saving' ? (
            <>
              <Loader2 size={13} className="spin" aria-hidden="true" /> Saving…
            </>
          ) : (
            <>
              <Check size={13} aria-hidden="true" /> Saved
            </>
          )}
        </span>
        <span className="status-sep" aria-hidden="true">·</span>
        <span>Ln {cursor.line}, Col {cursor.col}</span>
        <span className="status-sep" aria-hidden="true">·</span>
        <span>{words} words</span>
        <span className="status-sep" aria-hidden="true">·</span>
        <span>{chars} chars</span>
      </div>

      <div className="status-right">
        {isMarkdown && (
          <button
            type="button"
            className={`status-btn ${previewOpen ? 'active' : ''}`}
            onClick={onTogglePreview}
            aria-pressed={previewOpen}
          >
            <Eye size={13} aria-hidden="true" /> Preview
          </button>
        )}
        <div className="font-size-control" role="group" aria-label="Font size">
          <button type="button" className="icon-btn icon-btn-sm" aria-label="Decrease font size" title="Decrease font size" onClick={() => onFontSize(-1)}>
            <Minus size={13} aria-hidden="true" />
          </button>
          <span className="font-size-value">{fontSize}px</span>
          <button type="button" className="icon-btn icon-btn-sm" aria-label="Increase font size" title="Increase font size" onClick={() => onFontSize(1)}>
            <Plus size={13} aria-hidden="true" />
          </button>
        </div>
        <label className="status-lang">
          <span className="sr-only">Language mode</span>
          <select
            value={langOverride}
            onChange={(e) => onLangChange(e.target.value)}
            aria-label="Language mode"
          >
            {LANGUAGES.map((l) => (
              <option key={l.id} value={l.id}>
                {l.id === 'auto' ? `Auto (${labelOf(effectiveLang)})` : l.label}
              </option>
            ))}
          </select>
        </label>
      </div>
    </footer>
  );
}

function labelOf(id) {
  return LANGUAGES.find((l) => l.id === id)?.label ?? 'Plain Text';
}
