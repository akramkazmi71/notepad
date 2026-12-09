import { useEffect, useRef, useState } from 'react';
import { ChevronDown, Grid2x2 } from 'lucide-react';
import { APPS } from '../main/appRegistry';

// Dropdown next to the logo for switching apps. Highlights the current app and
// shows each app's icon + one-line description.
export default function AppSwitcher({ currentId, onPick }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  const current = APPS.find((a) => a.id === currentId) ?? APPS[0];

  useEffect(() => {
    if (!open) return undefined;
    function onDown(e) {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    }
    function onKey(e) {
      if (e.key === 'Escape') setOpen(false);
    }
    document.addEventListener('mousedown', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  return (
    <div className="app-switcher" ref={ref}>
      <button
        type="button"
        className={`app-switcher-trigger ${open ? 'active' : ''}`}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label="Switch app"
        onClick={() => setOpen((o) => !o)}
      >
        <Grid2x2 size={16} strokeWidth={1.75} aria-hidden="true" />
        <span>{current.name}</span>
        <ChevronDown size={14} strokeWidth={1.75} aria-hidden="true" />
      </button>
      {open && (
        <div className="app-switcher-menu" role="menu">
          {APPS.map((app) => {
            const Icon = app.icon;
            return (
              <button
                key={app.id}
                type="button"
                role="menuitem"
                className={`app-switcher-item ${app.id === currentId ? 'current' : ''}`}
                onClick={() => {
                  setOpen(false);
                  onPick(app.id);
                }}
              >
                <Icon size={18} strokeWidth={1.75} aria-hidden="true" className="app-switcher-icon" />
                <span className="app-switcher-meta">
                  <span className="app-switcher-name">{app.name}</span>
                  <span className="app-switcher-desc">{app.description}</span>
                </span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
