import { useEffect, useMemo, useRef, useState } from 'react';

// Subsequence fuzzy score: lower is better, -1 means no match. Rewards
// contiguous and start-of-word matches.
function fuzzyScore(query, text) {
  const q = query.toLowerCase();
  const t = text.toLowerCase();
  if (!q) return 0;
  let qi = 0;
  let score = 0;
  let prevIndex = -1;
  for (let ti = 0; ti < t.length && qi < q.length; ti++) {
    if (t[ti] === q[qi]) {
      if (prevIndex !== -1) score += ti - prevIndex; // prefer contiguous
      if (ti === 0 || /[\s/>-]/.test(t[ti - 1])) score -= 2; // prefer word starts
      prevIndex = ti;
      qi++;
    }
  }
  return qi === q.length ? score : -1;
}

// Ctrl/Cmd+K command palette: fuzzy search over apps and quick actions,
// keyboard navigable, with recently used items first when the query is empty.
export default function CommandPalette({ commands, recents = [], onClose }) {
  const [query, setQuery] = useState('');
  const [index, setIndex] = useState(0);
  const inputRef = useRef(null);
  const listRef = useRef(null);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  const results = useMemo(() => {
    const avail = commands.filter((c) => !c.disabled);
    const q = query.trim();
    if (!q) {
      const recentCmds = recents
        .map((id) => avail.find((c) => c.id === id))
        .filter(Boolean)
        .map((c) => ({ ...c, group: 'Recent' }));
      const recentIds = new Set(recentCmds.map((c) => c.id));
      const rest = avail.filter((c) => !recentIds.has(c.id));
      return [...recentCmds, ...rest];
    }
    return avail
      .map((c) => ({ c, s: fuzzyScore(q, `${c.label} ${c.keywords ?? ''}`) }))
      .filter((x) => x.s >= 0)
      .sort((a, b) => a.s - b.s)
      .map((x) => x.c);
  }, [commands, query, recents]);

  useEffect(() => {
    setIndex(0);
  }, [query]);

  useEffect(() => {
    const el = listRef.current?.querySelector('.palette-item.active');
    el?.scrollIntoView?.({ block: 'nearest' });
  }, [index]);

  function run(cmd) {
    if (!cmd) return;
    onClose();
    cmd.run();
  }

  return (
    <div className="palette-overlay" onMouseDown={onClose}>
      <div
        className="palette"
        role="dialog"
        aria-label="Command palette"
        onMouseDown={(e) => e.stopPropagation()}
      >
        <input
          ref={inputRef}
          className="palette-input"
          placeholder="Search apps and actions…"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'ArrowDown') {
              e.preventDefault();
              setIndex((i) => Math.min(i + 1, results.length - 1));
            } else if (e.key === 'ArrowUp') {
              e.preventDefault();
              setIndex((i) => Math.max(i - 1, 0));
            } else if (e.key === 'Enter') {
              e.preventDefault();
              run(results[index]);
            } else if (e.key === 'Escape') {
              onClose();
            }
          }}
          aria-label="Command palette search"
        />
        <ul className="palette-list" role="listbox" ref={listRef}>
          {results.length === 0 && <li className="palette-empty">No matching commands</li>}
          {results.map((cmd, i) => {
            const Icon = cmd.icon;
            return (
              <li key={cmd.id}>
                <button
                  type="button"
                  role="option"
                  aria-selected={i === index}
                  className={`palette-item ${i === index ? 'active' : ''}`}
                  onMouseEnter={() => setIndex(i)}
                  onClick={() => run(cmd)}
                >
                  {Icon && <Icon size={15} strokeWidth={1.75} aria-hidden="true" />}
                  <span className="palette-item-label">{cmd.label}</span>
                  {cmd.group && <span className="palette-group">{cmd.group}</span>}
                  {cmd.shortcut && <kbd className="menu-shortcut">{cmd.shortcut}</kbd>}
                </button>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}
