const isMac = typeof navigator !== 'undefined' && /Mac|iPhone|iPad/.test(navigator.platform);
const mod = isMac ? '⌘' : 'Ctrl';

const SHORTCUTS = [
  { keys: `${mod} K`, desc: 'Command palette' },
  { keys: `${mod} F`, desc: 'Find & replace' },
  { keys: `${mod} N`, desc: 'New note' },
  { keys: `${mod} S`, desc: 'Download' },
];

// Faint overlay shown while the editor is empty. pointer-events:none (via CSS)
// so it never blocks typing.
export default function EmptyState() {
  return (
    <div className="empty-state" aria-hidden="true">
      <p className="empty-headline">Start typing, paste JSON, or drop a file…</p>
      <ul className="empty-shortcuts">
        {SHORTCUTS.map((s) => (
          <li key={s.keys}>
            <kbd>{s.keys}</kbd>
            <span>{s.desc}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
