import { useState, useMemo, useRef, useCallback, useEffect } from 'react';
import {
  Columns2,
  Rows2,
  ArrowLeftRight,
  Trash2,
  Copy,
  ChevronDown,
  ChevronUp,
  CornerUpLeft,
  Upload,
} from 'lucide-react';
import { OptionsBar, CheckField } from '../../components/tool/OptionsBar';
import { StatsBar } from '../../components/tool/StatsBar';
import DiffView from '../../components/DiffView';
import { useToolInput } from '../../hooks/useToolInput';
import { useShell } from '../../main/store';
import { useHashRoute } from '../../main/useHashRoute';
import { detectLanguage } from '../../lib/language';
import { formatDocument } from '../../lib/formatters';
import { normalizeForDiff, unifiedDiff, diffSummary, sizeInfo } from '../../lib/transforms/diff';

export default function DiffApp() {
  const [original, setOriginal] = useToolInput('');
  const [changed, setChanged] = useState('');
  const [mode, setMode] = useState('split');
  const [opts, setOpts] = useState({ ignoreWhitespace: false, ignoreCase: false, ignoreEol: false });
  const [reset, setReset] = useState(0);
  const [computed, setComputed] = useState(false);
  const [navIndex, setNavIndex] = useState(0);
  const { cmTheme, sendToEditor, showToast } = useShell();
  const { navigate } = useHashRoute();
  const diffRef = useRef(null);
  const fileA = useRef(null);
  const fileB = useRef(null);

  const bump = useCallback(() => setReset((r) => r + 1), []);
  const anyIgnore = opts.ignoreWhitespace || opts.ignoreCase || opts.ignoreEol;
  // Detect from the Original side only so typing in Changed doesn't flip the
  // language and tear down the merge view mid-edit.
  const language = useMemo(() => detectLanguage(original), [original]);
  const size = useMemo(() => sizeInfo(original, changed), [original, changed]);
  const shouldShow = !size.large || computed;

  // When ignore options are on we compare normalized text (read-only); otherwise
  // the panes show the raw text and stay editable.
  const displayA = anyIgnore ? normalizeForDiff(original, opts) : original;
  const displayB = anyIgnore ? normalizeForDiff(changed, opts) : changed;

  const summary = useMemo(
    () => (shouldShow ? diffSummary(displayA, displayB) : { added: 0, removed: 0, changedHunks: 0 }),
    [displayA, displayB, shouldShow]
  );

  useEffect(() => {
    if (!size.large) setComputed(false);
  }, [size.large, original, changed]);

  function setOpt(k, v) {
    setOpts((o) => ({ ...o, [k]: v }));
    bump();
  }

  function swap() {
    setOriginal(changed);
    setChanged(original);
    bump();
  }

  function clear() {
    setOriginal('');
    setChanged('');
    bump();
  }

  function loadFile(ref, setter) {
    const file = ref.current?.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      setter(String(reader.result ?? ''));
      bump();
    };
    reader.readAsText(file);
  }

  async function formatBoth() {
    try {
      const lang = { json: 'json', javascript: 'javascript', typescript: 'typescript', html: 'html', css: 'css', markdown: 'markdown' }[language];
      if (!lang) {
        showToast(`No formatter for ${language}`);
        return;
      }
      const [a, b] = await Promise.all([
        formatDocument(lang, original, { indent: 2 }),
        formatDocument(lang, changed, { indent: 2 }),
      ]);
      setOriginal(a);
      setChanged(b);
      bump();
      showToast('Formatted both sides');
    } catch (err) {
      showToast(`Format failed: ${err.message}`);
    }
  }

  function copyPatch() {
    const patch = unifiedDiff(displayA, displayB);
    navigator.clipboard?.writeText(patch).then(
      () => showToast('Copied unified diff'),
      () => showToast('Could not copy')
    );
  }

  const goTo = useCallback(
    (delta) => {
      const count = diffRef.current?.chunkCount() ?? 0;
      if (!count) return;
      const next = navIndex + delta;
      setNavIndex(next);
      diffRef.current.scrollToChunk(next);
    },
    [navIndex]
  );

  // Next/previous change shortcuts (Alt+Down / Alt+Up).
  useEffect(() => {
    function onKey(e) {
      if (!e.altKey) return;
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        goTo(1);
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        goTo(-1);
      }
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [goTo]);

  function sendSide(text) {
    sendToEditor(text, 'replaceDoc');
    navigate('editor');
    showToast('Sent to editor');
  }

  return (
    <div className="tool-app">
      <OptionsBar>
        <div className="seg-group" role="group" aria-label="View mode">
          <button type="button" className={`seg ${mode === 'split' ? 'active' : ''}`} onClick={() => { setMode('split'); bump(); }}>
            <Columns2 size={14} aria-hidden="true" /> Split
          </button>
          <button type="button" className={`seg ${mode === 'unified' ? 'active' : ''}`} onClick={() => { setMode('unified'); bump(); }}>
            <Rows2 size={14} aria-hidden="true" /> Unified
          </button>
        </div>
        <button type="button" className="btn btn-secondary btn-sm" onClick={swap}><ArrowLeftRight size={14} aria-hidden="true" /> Swap</button>
        <button type="button" className="btn btn-secondary btn-sm" onClick={clear}><Trash2 size={14} aria-hidden="true" /> Clear</button>
        <button type="button" className="btn btn-secondary btn-sm" onClick={() => fileA.current?.click()}><Upload size={14} aria-hidden="true" /> Load original</button>
        <button type="button" className="btn btn-secondary btn-sm" onClick={() => fileB.current?.click()}><Upload size={14} aria-hidden="true" /> Load changed</button>
        <CheckField label="Ignore whitespace" checked={opts.ignoreWhitespace} onChange={(v) => setOpt('ignoreWhitespace', v)} />
        <CheckField label="Ignore case" checked={opts.ignoreCase} onChange={(v) => setOpt('ignoreCase', v)} />
        <CheckField label="Ignore EOL" checked={opts.ignoreEol} onChange={(v) => setOpt('ignoreEol', v)} />
        <button type="button" className="btn btn-secondary btn-sm" onClick={formatBoth}>Format both</button>
      </OptionsBar>

      <div className="tool-actions-row">
        <button type="button" className="btn btn-secondary btn-sm" onClick={() => goTo(-1)}><ChevronUp size={14} aria-hidden="true" /> Prev</button>
        <button type="button" className="btn btn-secondary btn-sm" onClick={() => goTo(1)}><ChevronDown size={14} aria-hidden="true" /> Next</button>
        <button type="button" className="btn btn-secondary btn-sm" onClick={copyPatch}><Copy size={14} aria-hidden="true" /> Copy unified diff</button>
        <button type="button" className="btn btn-secondary btn-sm" onClick={() => sendSide(original)}><CornerUpLeft size={14} aria-hidden="true" /> Original → editor</button>
        <button type="button" className="btn btn-secondary btn-sm" onClick={() => sendSide(changed)}><CornerUpLeft size={14} aria-hidden="true" /> Changed → editor</button>
        {anyIgnore && <span className="detected-chip">Comparing normalized text (read-only)</span>}
      </div>

      {size.large && !computed ? (
        <div className="diff-large">
          <p>
            Large input ({Math.round(size.bytes / 1_000_000)} MB, {size.lines.toLocaleString()} lines). Diffing runs on
            the main thread — press compute when ready.
          </p>
          <button type="button" className="btn btn-primary btn-sm" onClick={() => { setComputed(true); bump(); }}>
            Compute diff
          </button>
        </div>
      ) : (
        <div className="diff-container">
          <DiffView
            ref={diffRef}
            mode={mode}
            aDoc={displayA}
            bDoc={displayB}
            language={language}
            cmTheme={cmTheme}
            resetKey={`${reset}-${anyIgnore}`}
            onChange={anyIgnore ? undefined : (side, text) => (side === 'a' ? setOriginal(text) : setChanged(text))}
            onReady={() => setNavIndex(0)}
          />
        </div>
      )}

      <StatsBar
        stats={[
          { label: 'Added', value: `+${summary.added}` },
          { label: 'Removed', value: `-${summary.removed}` },
          { label: 'Changed hunks', value: summary.changedHunks },
          { label: 'Language', value: language },
        ]}
      />

      <input ref={fileA} type="file" accept="text/*,.txt,.json,.js,.css,.md" style={{ display: 'none' }} onChange={() => loadFile(fileA, setOriginal)} />
      <input ref={fileB} type="file" accept="text/*,.txt,.json,.js,.css,.md" style={{ display: 'none' }} onChange={() => loadFile(fileB, setChanged)} />
    </div>
  );
}
