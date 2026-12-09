import { useEffect, useRef, useState } from 'react';
import { X } from 'lucide-react';

// Self-contained find & replace toolbar operating on the CodeMirror view.
// Case-insensitive, with match counter and replace / replace-all.
export default function FindReplace({ viewRef, text, onChangeText, onClose }) {
  const [findText, setFindText] = useState('');
  const [replaceText, setReplaceText] = useState('');
  const [current, setCurrent] = useState(0);
  const [total, setTotal] = useState(0);
  const findInputRef = useRef(null);

  useEffect(() => {
    findInputRef.current?.focus();
  }, []);

  function findNext() {
    const view = viewRef.current;
    if (!findText || !view) {
      setCurrent(0);
      setTotal(0);
      return;
    }
    const needle = findText.toLowerCase();
    const haystack = text.toLowerCase();
    const matches = [];
    let pos = 0;
    while ((pos = haystack.indexOf(needle, pos)) !== -1) {
      matches.push(pos);
      pos += needle.length;
    }
    setTotal(matches.length);
    if (!matches.length) {
      setCurrent(0);
      return;
    }
    const cursor = view.state.selection.main.head;
    let idx = matches.findIndex((p) => p >= cursor);
    if (idx === -1) idx = 0;
    const at = matches[idx];
    setCurrent(idx + 1);
    view.dispatch({
      selection: { anchor: at, head: at + findText.length },
      scrollIntoView: true,
    });
    view.focus();
  }

  function replace() {
    const view = viewRef.current;
    if (!findText || !view) return;
    const sel = view.state.selection.main;
    const selected = view.state.doc.sliceString(sel.from, sel.to);
    if (selected.toLowerCase() === findText.toLowerCase()) {
      view.dispatch({
        changes: { from: sel.from, to: sel.to, insert: replaceText },
        selection: { anchor: sel.from, head: sel.from + replaceText.length },
      });
    } else {
      findNext();
    }
  }

  function replaceAll() {
    if (!findText) return;
    const regex = new RegExp(findText.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'gi');
    onChangeText(text.replace(regex, replaceText));
  }

  return (
    <div className="find-replace-toolbar">
      <div className="fr-group">
        <input
          ref={findInputRef}
          type="text"
          placeholder="Find…"
          value={findText}
          onChange={(e) => {
            setFindText(e.target.value);
            setCurrent(0);
            setTotal(0);
          }}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault();
              e.stopPropagation();
              findNext();
            } else if (e.key === 'Escape') {
              onClose();
            }
          }}
          className="fr-input"
          aria-label="Find text"
        />
        {total > 0 && (
          <span className="match-counter">
            {current}/{total}
          </span>
        )}
        <button onClick={findNext} className="btn btn-secondary btn-sm">Next</button>
      </div>
      <div className="fr-group">
        <input
          type="text"
          placeholder="Replace…"
          value={replaceText}
          onChange={(e) => setReplaceText(e.target.value)}
          className="fr-input"
          aria-label="Replace with"
        />
        <button onClick={replace} className="btn btn-secondary btn-sm">Replace</button>
        <button onClick={replaceAll} className="btn btn-secondary btn-sm">Replace All</button>
      </div>
      <button
        type="button"
        className="icon-btn fr-close"
        aria-label="Close find and replace"
        title="Close"
        onClick={onClose}
      >
        <X size={16} strokeWidth={1.75} aria-hidden="true" />
      </button>
    </div>
  );
}
