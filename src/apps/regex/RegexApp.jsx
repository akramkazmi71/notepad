import { useMemo, useState } from 'react';
import { AlertCircle, Check, ChevronDown, ChevronRight, Copy } from 'lucide-react';
import { usePersistedState } from '../../hooks/usePersistedState';
import './RegexApp.css';

const FLAGS = [
  { flag: 'g', label: 'global' },
  { flag: 'i', label: 'ignore case' },
  { flag: 'm', label: 'multiline' },
  { flag: 's', label: 'dotall' },
  { flag: 'u', label: 'unicode' },
  { flag: 'y', label: 'sticky' },
];

const CHEAT_SHEET = [
  { group: 'Character classes', items: [
    ['\\d', 'any digit (0-9)'],
    ['\\w', 'word char (a-z, 0-9, _)'],
    ['\\s', 'whitespace'],
    ['\\D \\W \\S', 'negations of the above'],
    ['.', 'any char except newline'],
    ['[abc]', 'any of a, b, or c'],
    ['[^abc]', 'anything except a, b, c'],
    ['[a-z]', 'range a through z'],
  ] },
  { group: 'Anchors', items: [
    ['^', 'start of string / line'],
    ['$', 'end of string / line'],
    ['\\b', 'word boundary'],
    ['\\B', 'non-word boundary'],
  ] },
  { group: 'Quantifiers', items: [
    ['*', '0 or more'],
    ['+', '1 or more'],
    ['?', '0 or 1 (optional)'],
    ['{n}', 'exactly n'],
    ['{n,}', 'n or more'],
    ['{n,m}', 'between n and m'],
    ['*?  +?', 'lazy (non-greedy)'],
  ] },
  { group: 'Groups & alternation', items: [
    ['(abc)', 'capture group'],
    ['(?:abc)', 'non-capturing group'],
    ['(?<name>abc)', 'named group'],
    ['a|b', 'a or b'],
    ['\\1', 'backreference to group 1'],
    ['(?=abc)', 'lookahead'],
    ['(?<=abc)', 'lookbehind'],
  ] },
];

const DEFAULT_TEST =
  'The quick brown fox jumps over the lazy dog.\n' +
  'Contact: jane@example.com or support@test.org\n' +
  'Order #1234 shipped on 2026-12-14 for $42.50.';

// Build a RegExp or return an error message. Never throws.
function compileRegex(pattern, flags) {
  if (!pattern) return { regex: null, error: null };
  try {
    return { regex: new RegExp(pattern, flags), error: null };
  } catch (err) {
    return { regex: null, error: err.message };
  }
}

// Collect matches. A non-global regex yields at most one match. Guard against
// zero-width matches causing an infinite loop by advancing lastIndex manually.
function findMatches(regex, text) {
  if (!regex || !text) return [];
  const matches = [];
  const MAX = 10000;

  if (!regex.global && !regex.sticky) {
    const m = regex.exec(text);
    if (m) {
      matches.push(toMatch(m));
    }
    return matches;
  }

  const re = new RegExp(regex.source, regex.flags);
  let m;
  while ((m = re.exec(text)) !== null) {
    matches.push(toMatch(m));
    if (m.index === re.lastIndex) {
      re.lastIndex += 1; // avoid infinite loop on empty matches
    }
    if (matches.length >= MAX) break;
  }
  return matches;
}

function toMatch(m) {
  return {
    value: m[0],
    index: m.index,
    groups: m.slice(1),
    named: m.groups ? { ...m.groups } : null,
  };
}

// Split text into alternating plain / highlighted segments from match ranges.
function buildSegments(text, matches) {
  const segments = [];
  let cursor = 0;
  for (let i = 0; i < matches.length; i += 1) {
    const { index, value } = matches[i];
    if (index < cursor) continue; // skip overlaps (shouldn't normally happen)
    if (index > cursor) {
      segments.push({ type: 'text', text: text.slice(cursor, index) });
    }
    // Zero-length matches can't be highlighted meaningfully; show a marker.
    segments.push({ type: 'mark', text: value, empty: value.length === 0, n: i + 1 });
    cursor = index + value.length;
  }
  if (cursor < text.length) {
    segments.push({ type: 'text', text: text.slice(cursor) });
  }
  return segments;
}

export default function RegexApp() {
  const [pattern, setPattern] = usePersistedState('regexPattern', '\\b\\w+@\\w+\\.\\w+\\b');
  const [flags, setFlags] = usePersistedState('regexFlags', 'g');
  const [replacement, setReplacement] = usePersistedState('regexReplacement', '[$&]');
  const [test, setTest] = useState(DEFAULT_TEST);
  const [cheatOpen, setCheatOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  const toggleFlag = (flag) => {
    setFlags((prev) => (prev.includes(flag) ? prev.replace(flag, '') : prev + flag));
  };

  const { regex, error } = useMemo(() => compileRegex(pattern, flags), [pattern, flags]);

  const matches = useMemo(() => findMatches(regex, test), [regex, test]);

  const segments = useMemo(() => buildSegments(test, matches), [test, matches]);

  const replaced = useMemo(() => {
    if (!regex || !test) return '';
    try {
      return test.replace(regex, replacement);
    } catch {
      return '';
    }
  }, [regex, test, replacement]);

  const copyReplaced = async () => {
    try {
      await navigator.clipboard.writeText(replaced);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      /* clipboard unavailable — ignore */
    }
  };

  return (
    <div className="tool-app">
      <div className="rx-scroll">
        {/* Pattern + flags */}
        <section className="rx-section">
          <label className="rx-label" htmlFor="rx-pattern">Pattern</label>
          <div className="rx-pattern-row">
            <span className="rx-slash">/</span>
            <input
              id="rx-pattern"
              className={`rx-pattern-input ${error ? 'rx-invalid' : ''}`}
              type="text"
              value={pattern}
              onChange={(e) => setPattern(e.target.value)}
              placeholder="enter a pattern…"
              spellCheck={false}
              autoCapitalize="off"
              autoCorrect="off"
              aria-invalid={!!error}
            />
            <span className="rx-slash">/{flags}</span>
          </div>

          <div className="rx-flags" role="group" aria-label="Flags">
            {FLAGS.map(({ flag, label }) => {
              const active = flags.includes(flag);
              return (
                <button
                  key={flag}
                  type="button"
                  className={`rx-chip ${active ? 'rx-chip-active' : ''}`}
                  onClick={() => toggleFlag(flag)}
                  aria-pressed={active}
                  title={label}
                >
                  <span className="rx-chip-flag">{flag}</span>
                  <span className="rx-chip-label">{label}</span>
                </button>
              );
            })}
          </div>

          {error && (
            <div className="rx-error" role="alert">
              <AlertCircle size={15} aria-hidden="true" />
              <span>Invalid pattern: {error}</span>
            </div>
          )}
        </section>

        {/* Test string + highlighted preview */}
        <section className="rx-section">
          <div className="rx-row-head">
            <label className="rx-label" htmlFor="rx-test">Test string</label>
            <span className={`rx-count ${matches.length ? 'rx-count-hit' : ''}`}>
              {matches.length} {matches.length === 1 ? 'match' : 'matches'}
            </span>
          </div>
          <textarea
            id="rx-test"
            className="rx-textarea"
            value={test}
            onChange={(e) => setTest(e.target.value)}
            rows={5}
            spellCheck={false}
            placeholder="Type or paste text to test against…"
          />

          <div className="rx-label rx-sub">Preview</div>
          <div className="rx-preview" aria-live="polite">
            {test ? (
              segments.map((seg, i) =>
                seg.type === 'mark' ? (
                  <mark key={i} className={`rx-mark ${seg.empty ? 'rx-mark-empty' : ''}`} title={`Match ${seg.n}`}>
                    {seg.empty ? '∅' : seg.text}
                  </mark>
                ) : (
                  <span key={i}>{seg.text}</span>
                )
              )
            ) : (
              <span className="rx-muted">Nothing to preview yet.</span>
            )}
          </div>
        </section>

        {/* Matches list */}
        <section className="rx-section">
          <div className="rx-label">Matches</div>
          {!regex && !error && <div className="rx-muted">Enter a pattern to see matches.</div>}
          {regex && matches.length === 0 && <div className="rx-muted">No matches found.</div>}
          {matches.length > 0 && (
            <div className="rx-matches">
              {matches.map((m, i) => (
                <div className="rx-match" key={i}>
                  <div className="rx-match-head">
                    <span className="rx-match-n">#{i + 1}</span>
                    <code className="rx-match-val">{m.value === '' ? '(empty)' : m.value}</code>
                    <span className="rx-match-idx">at {m.index}</span>
                  </div>
                  {(m.groups.length > 0 || m.named) && (
                    <ul className="rx-groups">
                      {m.groups.map((g, gi) => (
                        <li key={`g${gi}`}>
                          <span className="rx-group-key">${gi + 1}</span>
                          <code>{g === undefined ? '(undefined)' : g}</code>
                        </li>
                      ))}
                      {m.named &&
                        Object.entries(m.named).map(([name, val]) => (
                          <li key={`n${name}`}>
                            <span className="rx-group-key">${'<'}{name}{'>'}</span>
                            <code>{val === undefined ? '(undefined)' : val}</code>
                          </li>
                        ))}
                    </ul>
                  )}
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Replace */}
        <section className="rx-section">
          <label className="rx-label" htmlFor="rx-replace">Replace with</label>
          <input
            id="rx-replace"
            className="rx-replace-input"
            type="text"
            value={replacement}
            onChange={(e) => setReplacement(e.target.value)}
            placeholder="use $1, $<name>, $& …"
            spellCheck={false}
            autoCapitalize="off"
            autoCorrect="off"
          />
          <div className="rx-row-head">
            <div className="rx-label rx-sub">Result</div>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={copyReplaced}
              disabled={!replaced}
            >
              {copied ? <Check size={14} /> : <Copy size={14} />}
              {copied ? 'Copied' : 'Copy'}
            </button>
          </div>
          <textarea
            className="rx-textarea rx-output"
            value={replaced}
            readOnly
            rows={4}
            aria-label="Replacement result"
            placeholder="Replacement output appears here…"
          />
        </section>

        {/* Cheat sheet */}
        <section className="rx-section">
          <button
            type="button"
            className="rx-cheat-toggle"
            onClick={() => setCheatOpen((o) => !o)}
            aria-expanded={cheatOpen}
          >
            {cheatOpen ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
            Cheat sheet
          </button>
          {cheatOpen && (
            <div className="rx-cheat">
              {CHEAT_SHEET.map((col) => (
                <div className="rx-cheat-col" key={col.group}>
                  <div className="rx-cheat-group">{col.group}</div>
                  <ul>
                    {col.items.map(([token, desc]) => (
                      <li key={token}>
                        <code>{token}</code>
                        <span>{desc}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
