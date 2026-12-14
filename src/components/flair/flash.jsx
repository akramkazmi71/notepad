// The Flash flair module. Each flair module exports:
//   id        — the theme id it belongs to
//   LogoMark  — a 24x24 header glyph (swaps the Textpad pen when active)
//   Flair     — a pointer-events:none overlay that animates inside the header band
// Everything is self-contained (inline SVG + a scoped <style> block whose
// classes/keyframes are prefixed with the id), so modules never collide.

import { rootCss, reducedMotion } from './_shared';

export const id = 'flash';

// Original lightning-in-a-ring emblem (generic, not a trademarked logo).
function Emblem({ className }) {
  return (
    <svg className={className} width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle cx="12" cy="12" r="9.5" fill="#e8352e" />
      <circle cx="12" cy="12" r="9.5" fill="none" stroke="#fff" strokeWidth="0.8" opacity="0.4" />
      <path d="M13.4 4.5 L7.5 12.4 L11 12.4 L10 19.5 L16.2 11.2 L12.5 11.2 Z" fill="#ffe14d" stroke="#c9a400" strokeWidth="0.4" />
    </svg>
  );
}

export function LogoMark() {
  return <Emblem className="logo-mark" />;
}

// Readable running silhouette leaning into a sprint. ~30px tall, original.
function Runner() {
  return (
    <svg className="flash-figure" width="40" height="40" viewBox="0 0 40 40" aria-hidden="true">
      {/* trailing arm swung back */}
      <path className="flash-arm-back" d="M18 18 L8 22 Q5 23 7 25 L19 21 Z" fill="#c0251f" />
      {/* torso leaning forward */}
      <path d="M15 14 Q23 11 29 16 L26 25 Q19 27 14 23 Z" fill="#e8352e" />
      {/* chest bolt */}
      <path className="flash-chest" d="M22 15 L18 21 L21 21 L19 26 L26 19 L22 19 Z" fill="#ffe14d" />
      {/* lead arm reaching forward */}
      <path className="flash-arm-front" d="M27 17 L37 13 Q40 12 38 15 L28 20 Z" fill="#e8352e" />
      {/* driving front leg */}
      <path className="flash-leg-front" d="M24 24 L32 33 Q34 36 30 37 L22 28 Z" fill="#e8352e" />
      {/* back leg kicked out */}
      <path className="flash-leg-back" d="M19 24 L10 32 Q7 35 11 36 L22 28 Z" fill="#c0251f" />
      {/* boots */}
      <path d="M30 35 L33 37 L30 39 L28 37 Z" fill="#ffe14d" />
      <path d="M10 34 L12 37 L9 38 L8 35 Z" fill="#ffe14d" />
      {/* cowled head with ear-wings */}
      <circle cx="30" cy="12" r="5" fill="#e8352e" />
      <path d="M26 10 L21 7 L26 12 Z" fill="#ffe14d" className="flash-wing" />
      <path d="M34 10 L39 7 L34 12 Z" fill="#ffe14d" className="flash-wing" />
      <circle cx="31" cy="12" r="1.5" fill="#fff" />
    </svg>
  );
}

export function Flair() {
  return (
    <div className="flash-flair" aria-hidden="true">
      <Emblem className="flash-decal" />
      <div className="flash-run">
        <svg className="flash-trails" width="70" height="40" viewBox="0 0 70 40" aria-hidden="true">
          <g fill="none" strokeLinecap="round">
            <path d="M0 14 L44 14" stroke="#ffe14d" strokeWidth="3" opacity="0.85" />
            <path d="M-4 22 L50 22" stroke="#ffe14d" strokeWidth="4" opacity="0.7" />
            <path d="M0 30 L46 30" stroke="#ffe14d" strokeWidth="3" opacity="0.85" />
            <path className="flash-crackle" d="M16 12 L10 18 L18 17 L12 24" stroke="#fff6b8" strokeWidth="1.8" />
            <path className="flash-crackle" d="M34 20 L28 25 L36 24 L30 31" stroke="#fff6b8" strokeWidth="1.6" opacity="0.8" />
          </g>
        </svg>
        <Runner />
      </div>
      <style>{`
        ${rootCss(id)}
        .flash-decal { position: absolute; top: 50%; left: 50%; width: 30px; height: 30px; transform: translate(-50%, -50%); opacity: 0.12; }
        .flash-run { position: absolute; bottom: 2px; left: 0; display: flex; align-items: flex-end; will-change: transform; animation: flash-across 22s cubic-bezier(.2,0,.4,1) infinite; }
        .flash-trails { margin-right: -14px; margin-bottom: 4px; }
        .flash-figure { filter: drop-shadow(0 0 2px var(--accent-primary)); }
        .flash-chest { animation: flash-spark 0.3s ease-in-out infinite; }
        .flash-crackle { animation: flash-flicker 0.15s linear infinite; }
        .flash-arm-front, .flash-arm-back { transform-box: fill-box; transform-origin: 24px 18px; animation: flash-pump 0.22s linear infinite; }
        .flash-leg-front, .flash-leg-back { transform-box: fill-box; transform-origin: 22px 26px; animation: flash-stride 0.22s linear infinite; }
        @keyframes flash-across {
          0% { transform: translateX(-24vw); }
          20% { transform: translateX(122vw); }
          100% { transform: translateX(122vw); }
        }
        @keyframes flash-flicker { 0%, 100% { opacity: 1; } 50% { opacity: 0.3; } }
        @keyframes flash-spark { 0%, 100% { opacity: 0.85; } 50% { opacity: 1; filter: drop-shadow(0 0 3px #ffe14d); } }
        @keyframes flash-pump { 0%, 100% { transform: rotate(-14deg); } 50% { transform: rotate(14deg); } }
        @keyframes flash-stride { 0%, 100% { transform: rotate(12deg); } 50% { transform: rotate(-12deg); } }
        ${reducedMotion(`
          .flash-run { animation: none; transform: translateX(34vw); }
          .flash-trails, .flash-chest, .flash-crackle, .flash-arm-front, .flash-arm-back, .flash-leg-front, .flash-leg-back { animation: none; }
        `)}
      `}</style>
    </div>
  );
}
