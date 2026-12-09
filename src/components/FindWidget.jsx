import { useEffect, useRef, useState, useCallback } from 'react';
import {
  SearchQuery,
  setSearchQuery,
  findNext,
  findPrevious,
  replaceNext,
  replaceAll,
} from '@codemirror/search';
import { ChevronRight, ChevronDown, ArrowUp, ArrowDown, X, CaseSensitive, WholeWord, Regex } from 'lucide-react';

// Compute all match positions for the counter, mirroring the query options.
// Returns null for an invalid regular expression.
function matchPositions(docText, { search, caseSensitive, regexp, wholeWord }) {
  if (!search) return [];
  let re;
  try {
    let pat = regexp ? search : search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    if (wholeWord) pat = `\\b(?:${pat})\\b`;
    re = new RegExp(pat, 'g' + (caseSensitive ? '' : 'i'));
  } catch {
    return null;
  }
  const out = [];
  let m;
  while ((m = re.exec(docText)) !== null) {
    if (m[0] === '') {
      re.lastIndex++;
      continue;
    }
    out.push({ from: m.index, to: m.index + m[0].length });
    if (out.length > 100000) break;
  }
  return out;
}

function indexOfSelection(positions, sel) {
  return positions.findIndex((p) => p.from === sel.from && p.to === sel.to);
}

// A floating find/replace widget modeled on VSCode: match counter, prev/next,
// case / whole-word / regex toggles, and an expandable replace row.
export default function FindWidget({ viewRef, replaceMode, focusSignal, onClose }) {
  const [query, setQuery] = useState('');
  const [replace, setReplace] = useState('');
  const [caseSensitive, setCaseSensitive] = useState(false);
  const [wholeWord, setWholeWord] = useState(false);
  const [regexp, setRegexp] = useState(false);
  const [showReplace, setShowReplace] = useState(replaceMode);
  const [info, setInfo] = useState({ current: 0, total: 0, invalid: false });
  const findInputRef = useRef(null);
  const anchorRef = useRef(0); // cursor position when the widget was opened

  // Recompute the counter from the current selection.
  const syncCounter = useCallback(() => {
    const view = viewRef.current;
    if (!view) return;
    const positions = matchPositions(view.state.doc.toString(), { search: query, caseSensitive, regexp, wholeWord });
    if (positions === null) {
      setInfo({ current: 0, total: 0, invalid: true });
      return;
    }
    const idx = indexOfSelection(positions, view.state.selection.main);
    setInfo({ current: idx + 1, total: positions.length, invalid: false });
  }, [viewRef, query, caseSensitive, regexp, wholeWord]);

  // Push the query into CodeMirror and reveal the first match at/after the
  // opening cursor — WITHOUT focusing the editor (focus stays in the find box).
  useEffect(() => {
    const view = viewRef.current;
    if (!view) return;
    const q = new SearchQuery({ search: query, replace, caseSensitive, regexp, wholeWord });
    const positions = matchPositions(view.state.doc.toString(), { search: query, caseSensitive, regexp, wholeWord });
    if (positions === null) {
      view.dispatch({ effects: setSearchQuery.of(q) });
      setInfo({ current: 0, total: 0, invalid: true });
      return;
    }
    if (!positions.length) {
      view.dispatch({ effects: setSearchQuery.of(q) });
      setInfo({ current: 0, total: 0, invalid: false });
      return;
    }
    let idx = positions.findIndex((p) => p.from >= anchorRef.current);
    if (idx === -1) idx = 0;
    const p = positions[idx];
    view.dispatch({ effects: setSearchQuery.of(q), selection: { anchor: p.from, head: p.to }, scrollIntoView: true });
    setInfo({ current: idx + 1, total: positions.length, invalid: false });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [query, caseSensitive, regexp, wholeWord]);

  // Focus + select the find field when opened (or re-opened via Cmd+F), and
  // remember the cursor as the anchor for "first match".
  useEffect(() => {
    const view = viewRef.current;
    const sel = view?.state.selection.main;
    if (view && sel) {
      anchorRef.current = sel.from;
      if (!sel.empty) {
        const selected = view.state.doc.sliceString(sel.from, sel.to);
        if (selected && !selected.includes('\n')) setQuery(selected);
      }
    }
    findInputRef.current?.focus();
    findInputRef.current?.select();
  }, [focusSignal, viewRef]);

  // Keep the live query's replacement text current without moving the selection.
  useEffect(() => {
    const view = viewRef.current;
    if (!view) return;
    view.dispatch({ effects: setSearchQuery.of(new SearchQuery({ search: query, replace, caseSensitive, regexp, wholeWord })) });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [replace]);

  useEffect(() => {
    if (replaceMode) setShowReplace(true);
  }, [replaceMode]);

  // Navigation never focuses the editor (that would let Enter's follow-up input
  // event insert a newline over the selected match).
  function next() {
    const view = viewRef.current;
    if (!view) return;
    findNext(view);
    syncCounter();
  }
  function prev() {
    const view = viewRef.current;
    if (!view) return;
    findPrevious(view);
    syncCounter();
  }
  function doReplace() {
    const view = viewRef.current;
    if (!view) return;
    replaceNext(view);
    syncCounter();
  }
  function doReplaceAll() {
    const view = viewRef.current;
    if (!view) return;
    replaceAll(view);
    syncCounter();
  }

  const counter = info.invalid
    ? 'Invalid regex'
    : info.total === 0
    ? query
      ? 'No results'
      : ''
    : `${info.current || '?'} of ${info.total}`;

  return (
    <div className="find-widget" role="search" aria-label="Find and replace">
      <button
        type="button"
        className="fw-expand"
        aria-label={showReplace ? 'Hide replace' : 'Show replace'}
        title="Toggle Replace"
        onClick={() => setShowReplace((v) => !v)}
      >
        {showReplace ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
      </button>

      <div className="fw-rows">
        <div className="fw-row">
          <div className="fw-field">
            <input
              ref={findInputRef}
              className={`fw-input ${info.invalid ? 'fw-invalid' : ''}`}
              placeholder="Find"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  e.shiftKey ? prev() : next();
                } else if (e.key === 'Escape') {
                  e.preventDefault();
                  onClose();
                }
              }}
              aria-label="Find"
            />
            <span className="fw-count">{counter}</span>
            <button type="button" className={`fw-toggle ${caseSensitive ? 'active' : ''}`} title="Match Case" aria-pressed={caseSensitive} onClick={() => setCaseSensitive((v) => !v)}>
              <CaseSensitive size={15} />
            </button>
            <button type="button" className={`fw-toggle ${wholeWord ? 'active' : ''}`} title="Match Whole Word" aria-pressed={wholeWord} onClick={() => setWholeWord((v) => !v)}>
              <WholeWord size={15} />
            </button>
            <button type="button" className={`fw-toggle ${regexp ? 'active' : ''}`} title="Use Regular Expression" aria-pressed={regexp} onClick={() => setRegexp((v) => !v)}>
              <Regex size={15} />
            </button>
          </div>
          <button type="button" className="fw-btn" title="Previous match (Shift+Enter)" aria-label="Previous match" onClick={prev} disabled={!info.total}>
            <ArrowUp size={15} />
          </button>
          <button type="button" className="fw-btn" title="Next match (Enter)" aria-label="Next match" onClick={next} disabled={!info.total}>
            <ArrowDown size={15} />
          </button>
          <button type="button" className="fw-btn" title="Close (Esc)" aria-label="Close" onClick={onClose}>
            <X size={15} />
          </button>
        </div>

        {showReplace && (
          <div className="fw-row">
            <div className="fw-field">
              <input
                className="fw-input"
                placeholder="Replace"
                value={replace}
                onChange={(e) => setReplace(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    doReplace();
                  } else if (e.key === 'Escape') {
                    onClose();
                  }
                }}
                aria-label="Replace"
              />
            </div>
            <button type="button" className="fw-btn fw-text" title="Replace (Enter)" onClick={doReplace} disabled={!info.total}>
              Replace
            </button>
            <button type="button" className="fw-btn fw-text" title="Replace All" onClick={doReplaceAll} disabled={!info.total}>
              All
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
