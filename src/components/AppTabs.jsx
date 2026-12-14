import { useCallback, useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { APPS } from '../main/appRegistry';

// Inline app bar: every app shown as a tab in the header (icon + name), the
// active one highlighted. Overflow scrolls horizontally with no visible
// scrollbar; ‹ › arrows appear only when there is more content off that edge,
// and the active tab is kept in view.
export default function AppTabs({ currentId, onPick }) {
  const scrollerRef = useRef(null);
  const activeRef = useRef(null);
  const [atStart, setAtStart] = useState(true);
  const [atEnd, setAtEnd] = useState(true);

  const updateEdges = useCallback(() => {
    const el = scrollerRef.current;
    if (!el) return;
    setAtStart(el.scrollLeft <= 1);
    setAtEnd(el.scrollLeft + el.clientWidth >= el.scrollWidth - 1);
  }, []);

  useEffect(() => {
    updateEdges();
    const el = scrollerRef.current;
    if (!el) return undefined;
    el.addEventListener('scroll', updateEdges, { passive: true });
    window.addEventListener('resize', updateEdges);
    return () => {
      el.removeEventListener('scroll', updateEdges);
      window.removeEventListener('resize', updateEdges);
    };
  }, [updateEdges]);

  useEffect(() => {
    activeRef.current?.scrollIntoView?.({ inline: 'nearest', block: 'nearest' });
    updateEdges();
  }, [currentId, updateEdges]);

  const scrollByDir = (dir) => scrollerRef.current?.scrollBy({ left: dir * 240, behavior: 'smooth' });

  const apps = APPS.filter((a) => !a.hidden);

  return (
    <div className="app-tabs-wrap">
      <button
        type="button"
        className={`app-tabs-arrow ${atStart ? 'app-tabs-arrow-hidden' : ''}`}
        onClick={() => scrollByDir(-1)}
        aria-label="Scroll apps left"
        tabIndex={atStart ? -1 : 0}
      >
        <ChevronLeft size={16} aria-hidden="true" />
      </button>

      <div className="app-tabs" ref={scrollerRef} role="tablist" aria-label="Apps">
        {apps.map((app) => {
          const Icon = app.icon;
          const active = app.id === currentId;
          return (
            <button
              key={app.id}
              type="button"
              role="tab"
              aria-selected={active}
              ref={active ? activeRef : undefined}
              className={`app-tab ${active ? 'active' : ''}`}
              onClick={() => onPick(app.id)}
              title={`${app.name} — ${app.description}`}
            >
              <Icon size={16} strokeWidth={1.75} aria-hidden="true" />
              <span className="app-tab-name">{app.name}</span>
            </button>
          );
        })}
      </div>

      <button
        type="button"
        className={`app-tabs-arrow ${atEnd ? 'app-tabs-arrow-hidden' : ''}`}
        onClick={() => scrollByDir(1)}
        aria-label="Scroll apps right"
        tabIndex={atEnd ? -1 : 0}
      >
        <ChevronRight size={16} aria-hidden="true" />
      </button>
    </div>
  );
}
