import { useState } from 'react';
import './TabbedApp.css';

// A lightweight hub that groups several full apps behind one header entry via a
// top tab bar. Each child keeps its own `.tool-app`; only the active tab is
// mounted so background timers/clocks in the others don't run.
export default function TabbedApp({ tabs, ariaLabel }) {
  const [active, setActive] = useState(tabs[0].id);
  return (
    <div className="hub-root">
      <div className="hub-tabs" role="tablist" aria-label={ariaLabel}>
        {tabs.map((t) => {
          const Icon = t.icon;
          const on = active === t.id;
          return (
            <button
              key={t.id}
              type="button"
              role="tab"
              aria-selected={on}
              className={`hub-tab ${on ? 'hub-tab-on' : ''}`}
              onClick={() => setActive(t.id)}
            >
              {Icon && <Icon size={15} aria-hidden="true" />}
              {t.label}
            </button>
          );
        })}
      </div>
      <div className="hub-content">
        {tabs.map((t) => {
          const on = active === t.id;
          // keepAlive tabs stay mounted (hidden) so running state — e.g. a timer
          // — survives switching away; others unmount to stop background work.
          if (!on && !t.keepAlive) return null;
          const C = t.Component;
          return (
            <div key={t.id} className={`hub-pane${on ? '' : ' hub-hidden'}`}>
              <C />
            </div>
          );
        })}
      </div>
    </div>
  );
}
