import { useEffect, useRef, useState } from 'react';
import { ChevronDown } from 'lucide-react';

// A small dropdown menu. `trigger` describes the button; `items` is a list of
// { label, icon, onClick, disabled } (or { separator: true }).
export default function Menu({ trigger, items, align = 'right' }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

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

  const TriggerIcon = trigger.icon;

  return (
    <div className="menu" ref={ref}>
      <button
        type="button"
        className={`btn btn-secondary menu-trigger ${open ? 'active' : ''}`}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={trigger.label}
        title={trigger.label}
        onClick={() => setOpen((o) => !o)}
      >
        {TriggerIcon && <TriggerIcon size={16} strokeWidth={1.75} aria-hidden="true" />}
        {trigger.text && <span>{trigger.text}</span>}
        <ChevronDown size={14} strokeWidth={1.75} aria-hidden="true" />
      </button>
      {open && (
        <div className={`menu-popup menu-${align}`} role="menu">
          {items.map((item, i) =>
            item.separator ? (
              <div key={`sep-${i}`} className="menu-separator" role="separator" />
            ) : (
              <button
                key={item.label}
                type="button"
                role="menuitem"
                className="menu-item"
                disabled={item.disabled}
                onClick={() => {
                  setOpen(false);
                  item.onClick?.();
                }}
              >
                {item.icon && <item.icon size={15} strokeWidth={1.75} aria-hidden="true" />}
                <span>{item.label}</span>
                {item.shortcut && <kbd className="menu-shortcut">{item.shortcut}</kbd>}
              </button>
            )
          )}
        </div>
      )}
    </div>
  );
}
