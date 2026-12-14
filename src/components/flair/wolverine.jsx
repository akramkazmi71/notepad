// Wolverine flair module. Each flair module exports:
//   id        — the theme id it belongs to
//   LogoMark  — a 24x24 header glyph (swaps the Textpad pen when active)
//   Flair     — an absolutely-positioned, pointer-events:none overlay that
//               animates within the header band and rests between passes.
// Everything is self-contained (inline SVG + a scoped <style> block whose
// classes/keyframes are prefixed with the id), so modules never collide.

import { rootCss, reducedMotion } from './_shared';

export const id = 'wolverine';

export function LogoMark() {
  // Three adamantium claw blades springing from a knuckle guard.
  return (
    <svg className="logo-mark" width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <rect x="3" y="3" width="18" height="18" rx="5" fill="#2a3b8f" />
      <g stroke="#e8edf2" strokeWidth="2" strokeLinecap="round">
        <line x1="8" y1="19" x2="8" y2="7" />
        <line x1="12" y1="19" x2="12" y2="5" />
        <line x1="16" y1="19" x2="16" y2="7" />
      </g>
      <path d="M6 18 Q12 20.5 18 18 L18 20.5 Q12 22.5 6 20.5 Z" fill="#ffd21f" />
    </svg>
  );
}

export function Flair() {
  return (
    <div className="wolverine-flair" aria-hidden="true">
      <div className="wolverine-stage">
        <svg className="wolverine-svg" width="140" height="50" viewBox="0 0 140 50" aria-hidden="true">
          <defs>
            <linearGradient id="wolverine-steel" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#f4f7fa" />
              <stop offset="48%" stopColor="#cdd4dc" />
              <stop offset="100%" stopColor="#7c858f" />
            </linearGradient>
          </defs>
          {/* adamantium blades springing from a gloved fist */}
          <g className="wolverine-blades">
            <path d="M54 50 L50 20 L54 5 L58 20 L58 50 Z" fill="url(#wolverine-steel)" stroke="#5c646d" strokeWidth="0.6" />
            <path d="M68 50 L64 17 L68 2 L72 17 L72 50 Z" fill="url(#wolverine-steel)" stroke="#5c646d" strokeWidth="0.6" />
            <path d="M82 50 L78 20 L82 5 L86 20 L86 50 Z" fill="url(#wolverine-steel)" stroke="#5c646d" strokeWidth="0.6" />
            {/* yellow knuckle guard */}
            <path d="M46 44 Q68 38 90 44 L90 50 L46 50 Z" fill="#ffd21f" stroke="#c99a05" strokeWidth="0.8" />
            {/* travelling metallic glint */}
            <rect className="wolverine-glint" x="48" y="0" width="6" height="50" fill="#ffffff" opacity="0.85" />
          </g>
          {/* yellow/silver slash marks that snikt in after the blades land */}
          <g className="wolverine-slash" stroke="#ffd21f" strokeWidth="3" strokeLinecap="round" fill="none">
            <line x1="20" y1="44" x2="52" y2="8" />
            <line x1="34" y1="46" x2="66" y2="10" pathLength="100" />
            <line x1="48" y1="44" x2="80" y2="8" />
          </g>
        </svg>
      </div>
      <style>{`${rootCss(id)}
        .wolverine-stage { position: absolute; top: 50%; left: 50%; transform: translate(-50%, -50%); opacity: 0; animation: wolverine-show 24s ease-in-out infinite; }
        .wolverine-svg { display: block; filter: drop-shadow(0 0 2px var(--accent-primary)); }
        .wolverine-blades { animation: wolverine-slide 24s ease-in-out infinite; }
        .wolverine-glint { animation: wolverine-glint 24s ease-in-out infinite; }
        .wolverine-slash { stroke-dasharray: 54; stroke-dashoffset: 54; opacity: 0; animation: wolverine-snikt 24s ease-in-out infinite; }
        @keyframes wolverine-show { 0% { opacity: 0; } 4% { opacity: 0.85; } 39% { opacity: 0.85; } 48% { opacity: 0; } 100% { opacity: 0; } }
        @keyframes wolverine-slide { 0% { transform: translateY(34px); } 9% { transform: translateY(0); } 100% { transform: translateY(0); } }
        @keyframes wolverine-glint { 0%, 11% { transform: translateX(0); opacity: 0; } 14% { opacity: 0.85; } 23% { transform: translateX(38px); opacity: 0; } 100% { transform: translateX(38px); opacity: 0; } }
        @keyframes wolverine-snikt { 0%, 18% { stroke-dashoffset: 54; opacity: 0; } 23% { opacity: 1; } 30% { stroke-dashoffset: 0; opacity: 1; } 39% { opacity: 0.9; } 48% { opacity: 0; stroke-dashoffset: 0; } 100% { opacity: 0; } }
        ${reducedMotion(`
          .wolverine-stage { animation: none; opacity: 0.8; }
          .wolverine-blades, .wolverine-glint { animation: none; }
          .wolverine-glint { opacity: 0; }
          .wolverine-slash { animation: none; stroke-dashoffset: 0; opacity: 0.9; }
        `)}
      `}</style>
    </div>
  );
}
