// Captain America flair module. Each flair module exports:
//   id        — the theme id it belongs to
//   LogoMark  — a 24x24 header glyph (swaps the Textpad pen when active)
//   Flair     — an absolute, pointer-events:none overlay with themed decoration
// The shared .flair-lane wrapper clips this to the header band and paints it
// behind the controls, so the module only fills the lane (via rootCss) and keeps
// every moving part inside the ~50px band on a pass/rest rhythm.

import { rootCss, reducedMotion } from './_shared';

export const id = 'captainamerica';

function Star({ cx, cy, r, fill }) {
  const pts = [];
  for (let i = 0; i < 5; i++) {
    const outer = (i * 72 - 90) * (Math.PI / 180);
    const inner = (i * 72 - 90 + 36) * (Math.PI / 180);
    pts.push(`${cx + r * Math.cos(outer)},${cy + r * Math.sin(outer)}`);
    pts.push(`${cx + r * 0.42 * Math.cos(inner)},${cy + r * 0.42 * Math.sin(inner)}`);
  }
  return <polygon points={pts.join(' ')} fill={fill} />;
}

export function LogoMark() {
  return (
    <svg className="logo-mark" width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <rect x="3" y="3" width="18" height="18" rx="5" fill="var(--accent-primary)" />
      <circle cx="12" cy="12" r="7.5" fill="#c8102e" />
      <circle cx="12" cy="12" r="5.6" fill="#fff" />
      <circle cx="12" cy="12" r="3.7" fill="#c8102e" />
      <circle cx="12" cy="12" r="2.1" fill="#1b2a63" />
      <Star cx={12} cy={12} r={1.9} fill="#fff" />
    </svg>
  );
}

// Shield rendered ~30px: the thrown prop.
function Shield({ size }) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" aria-hidden="true">
      <circle cx="24" cy="24" r="22" fill="#c8102e" />
      <circle cx="24" cy="24" r="16.5" fill="#fff" />
      <circle cx="24" cy="24" r="11" fill="#c8102e" />
      <circle cx="24" cy="24" r="6.2" fill="#1b2a63" />
      <Star cx={24} cy={24} r={5.4} fill="#fff" />
    </svg>
  );
}

export function Flair() {
  return (
    <div className="captainamerica-flair" aria-hidden="true">
      <div className="captainamerica-mark"><Shield size={24} /></div>
      <div className="captainamerica-fly">
        <div className="captainamerica-spin"><Shield size={30} /></div>
      </div>
      <style>{`${rootCss(id)}
        .captainamerica-mark { position: absolute; top: 13px; left: 50%; margin-left: -12px; opacity: 0.1; }
        .captainamerica-fly { position: absolute; top: 10px; left: 0; opacity: 0; will-change: transform; filter: drop-shadow(0 0 2px var(--accent-primary)); animation: captainamerica-throw 24s ease-in-out infinite; }
        .captainamerica-spin { animation: captainamerica-spin 0.5s linear infinite; }
        /* The whole arc stays inside the band: translateY only moves between +4px
           and -6px, so a 30px shield at top:10px never dips below the header line. */
        @keyframes captainamerica-throw {
          0% { transform: translate(-16vw, 4px); opacity: 0; }
          4% { opacity: 0.85; }
          8% { transform: translate(14vw, -4px); }
          20% { transform: translate(45vw, -6px); }
          32% { transform: translate(78vw, -4px); }
          40% { transform: translate(104vw, 4px); opacity: 0.85; }
          44% { transform: translate(112vw, 4px); opacity: 0; }
          100% { transform: translate(112vw, 4px); opacity: 0; }
        }
        @keyframes captainamerica-spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }
        ${reducedMotion(`
          .captainamerica-fly { animation: none; opacity: 0.85; transform: translate(45vw, -2px); }
          .captainamerica-spin { animation: none; }
        `)}
      `}</style>
    </div>
  );
}
