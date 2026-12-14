// Doctor Strange flair module. Each flair module exports:
//   id        — the theme id it belongs to
//   LogoMark  — a 24x24 header glyph (swaps the Textpad pen when active)
//   Flair     — an absolutely-positioned, pointer-events:none overlay that
//               animates within the header band and rests between passes.
// Everything is self-contained (inline SVG + a scoped <style> block whose
// classes/keyframes are prefixed with the id), so modules never collide.

import { rootCss, reducedMotion } from './_shared';

export const id = 'drstrange';

export function LogoMark() {
  // Eye of Agamotto — eye within a mandala ring.
  return (
    <svg className="logo-mark" width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <rect x="3" y="3" width="18" height="18" rx="5" fill="#1a1333" />
      <circle cx="12" cy="12" r="7.5" fill="none" stroke="#ffcf40" strokeWidth="1.3" />
      <circle cx="12" cy="12" r="5.2" fill="none" stroke="#ff8c2b" strokeWidth="0.9" />
      <path d="M12 8.6 Q17 12 12 15.4 Q7 12 12 8.6 Z" fill="#53e08a" stroke="#2a8c3a" strokeWidth="0.5" />
      <circle cx="12" cy="12" r="1.4" fill="#0e2d1c" />
    </svg>
  );
}

export function Flair() {
  return (
    <div className="drstrange-flair" aria-hidden="true">
      <div className="drstrange-stage">
        {/* sling-ring portal: concentric sparking orange rings */}
        <svg className="drstrange-portal" width="46" height="46" viewBox="0 0 46 46" aria-hidden="true">
          <g fill="none" strokeLinecap="round">
            <circle className="drstrange-ring-a" cx="23" cy="23" r="21" stroke="#ff8c2b" strokeWidth="2.4" strokeDasharray="3 7" />
            <circle className="drstrange-ring-b" cx="23" cy="23" r="15" stroke="#ffcf40" strokeWidth="1.8" strokeDasharray="6 5" />
            <circle className="drstrange-ring-c" cx="23" cy="23" r="9" stroke="#ff8c2b" strokeWidth="1.6" strokeDasharray="4 4" />
            <g className="drstrange-sparks" stroke="#ffe08a" strokeWidth="1.6">
              <line x1="23" y1="0" x2="23" y2="5" />
              <line x1="23" y1="41" x2="23" y2="46" />
              <line x1="0" y1="23" x2="5" y2="23" />
              <line x1="41" y1="23" x2="46" y2="23" />
            </g>
          </g>
        </svg>
        {/* the red Cloak of Levitation flying out of the portal */}
        <svg className="drstrange-cloak" width="22" height="34" viewBox="0 0 22 34" aria-hidden="true">
          <path d="M11 2 Q18 4 16 11 L19 30 Q15 26 13 32 Q11 27 9 32 Q7 26 3 30 L6 11 Q4 4 11 2 Z" fill="#b11313" stroke="#8a0d0d" strokeWidth="0.6" />
          <path d="M11 2 L11 18" stroke="#8a0d0d" strokeWidth="1" />
          <rect x="7.5" y="3.5" width="7" height="2.4" rx="1" fill="#ffcf40" />
        </svg>
      </div>
      <style>{`${rootCss(id)}
        .drstrange-stage { position: absolute; top: 50%; left: 50%; transform: translate(-50%, -50%); width: 46px; height: 46px; filter: drop-shadow(0 0 2px var(--accent-primary)); }
        .drstrange-portal { position: absolute; top: 0; left: 0; opacity: 0; transform: scale(0.1) rotate(-30deg); transform-origin: 23px 23px; animation: drstrange-open 24s ease-in-out infinite; }
        .drstrange-ring-a { transform-origin: 23px 23px; animation: drstrange-spin 9s linear infinite; }
        .drstrange-ring-b { transform-origin: 23px 23px; animation: drstrange-spin-rev 7s linear infinite; }
        .drstrange-ring-c { transform-origin: 23px 23px; animation: drstrange-spin 5s linear infinite; }
        .drstrange-sparks { transform-origin: 23px 23px; animation: drstrange-spark 24s ease-in-out infinite; }
        .drstrange-cloak { position: absolute; top: 6px; left: 12px; opacity: 0; animation: drstrange-fly 24s ease-in-out infinite; }
        @keyframes drstrange-open { 0% { opacity: 0; transform: scale(0.1) rotate(-30deg); } 10% { opacity: 0.8; transform: scale(1) rotate(0deg); } 38% { opacity: 0.8; transform: scale(1) rotate(0deg); } 48% { opacity: 0; transform: scale(0.1) rotate(30deg); } 100% { opacity: 0; transform: scale(0.1) rotate(30deg); } }
        @keyframes drstrange-spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }
        @keyframes drstrange-spin-rev { 0% { transform: rotate(0deg); } 100% { transform: rotate(-360deg); } }
        @keyframes drstrange-spark { 0%, 8% { opacity: 0; } 11% { opacity: 1; } 16% { opacity: 0.3; } 38% { opacity: 0.4; } 48% { opacity: 0; } 100% { opacity: 0; } }
        @keyframes drstrange-fly { 0%, 11% { opacity: 0; transform: translate(0, 10px) scale(0.3) rotate(-6deg); } 19% { opacity: 0.8; transform: translate(14px, -4px) scale(1) rotate(4deg); } 35% { opacity: 0.8; transform: translate(20px, -2px) scale(1) rotate(-4deg); } 45% { opacity: 0; transform: translate(26px, -8px) scale(0.9) rotate(6deg); } 100% { opacity: 0; transform: translate(26px, -8px) scale(0.9); } }
        ${reducedMotion(`
          .drstrange-portal { animation: none; opacity: 0.75; transform: scale(1) rotate(0deg); }
          .drstrange-ring-a, .drstrange-ring-b, .drstrange-ring-c, .drstrange-sparks { animation: none; }
          .drstrange-sparks { opacity: 0.6; }
          .drstrange-cloak { animation: none; opacity: 0.8; transform: translate(18px, -2px) rotate(-2deg); }
        `)}
      `}</style>
    </div>
  );
}
