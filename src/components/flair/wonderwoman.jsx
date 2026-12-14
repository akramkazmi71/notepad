// Wonder Woman flair module. Each flair module exports:
//   id        — the theme id it belongs to
//   LogoMark  — a 24x24 header glyph (swaps the Textpad pen when active)
//   Flair     — a pointer-events:none overlay that animates inside the header band
// Everything is self-contained (inline SVG + a scoped <style> block whose
// classes/keyframes are prefixed with the id), so modules never collide.

import { rootCss, reducedMotion } from './_shared';

export const id = 'wonderwoman';

// Original winged-crest emblem (generic, not a trademarked logo).
function Crest({ className }) {
  return (
    <svg className={className} width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <rect x="3" y="3" width="18" height="18" rx="6" fill="#1e2a63" />
      <path d="M4 12 Q8 9 11 12 L11 10 L13 10 L13 12 Q16 9 20 12 Q16 11 13 13 L13 18 L11 18 L11 13 Q8 11 4 12 Z" fill="#ffcf40" />
      <path d="M10.6 12.6 L12 10.6 L13.4 12.6 L12 14.4 Z" fill="#c81d3a" />
    </svg>
  );
}

export function LogoMark() {
  return <Crest className="logo-mark" />;
}

// A warrior striding while whirling a golden lasso. ~30px tall, original.
function Warrior() {
  return (
    <svg className="wonderwoman-figure" width="40" height="42" viewBox="0 0 40 42" aria-hidden="true">
      {/* raised arm holding the lasso */}
      <path d="M18 20 L26 10" stroke="#f0c39a" strokeWidth="3" strokeLinecap="round" />
      {/* red bustier */}
      <path d="M13 18 Q19 15 25 18 L23 26 Q19 28 15 26 Z" fill="#c81d3a" />
      {/* gold belt / star */}
      <path d="M16 25 L19 22 L22 25 L19 28 Z" fill="#ffcf40" />
      {/* blue skirt + striding legs */}
      <path d="M15 26 L10 40 L14 41 L18 28 Z" fill="#1e2a63" />
      <path d="M21 26 L26 38 L22 41 L18 28 Z" fill="#1e2a63" />
      {/* boots */}
      <path d="M10 39 L13 41 L12 42 L9 41 Z" fill="#c81d3a" />
      <path d="M24 38 L26 41 L23 42 L22 40 Z" fill="#c81d3a" />
      {/* head + tiara */}
      <circle cx="19" cy="11" r="4.6" fill="#f0c39a" />
      <path d="M14 10 Q19 4 24 10 Q19 7 14 10 Z" fill="#2a2320" />
      <path d="M15 9 L23 9 L19 6.5 Z" fill="#ffcf40" />
      <path d="M18.4 8.3 L19 7.3 L19.6 8.3 L19 9.1 Z" fill="#c81d3a" />
      {/* bracelet deflection flash */}
      <g className="wonderwoman-bracelet">
        <path d="M14 20 L18 24 M18 20 L14 24" stroke="#fff7d6" strokeWidth="1.6" strokeLinecap="round" />
      </g>
    </svg>
  );
}

export function Flair() {
  return (
    <div className="wonderwoman-flair" aria-hidden="true">
      <Crest className="wonderwoman-decal" />
      <div className="wonderwoman-run">
        {/* spinning golden lasso loop above the raised hand */}
        <svg className="wonderwoman-lasso" width="48" height="30" viewBox="0 0 48 30" aria-hidden="true">
          <ellipse className="wonderwoman-loop" cx="24" cy="15" rx="20" ry="11" fill="none" stroke="#ffe27a" strokeWidth="3.4" />
          <circle className="wonderwoman-spark" cx="44" cy="15" r="2.6" fill="#fff7d6" />
        </svg>
        <Warrior />
      </div>
      <style>{`
        ${rootCss(id)}
        .wonderwoman-decal { position: absolute; top: 50%; left: 50%; width: 30px; height: 30px; transform: translate(-50%, -50%); opacity: 0.12; }
        .wonderwoman-run { position: absolute; bottom: 2px; left: 0; will-change: transform; animation: wonderwoman-across 36s cubic-bezier(.35,0,.5,1) infinite; }
        .wonderwoman-figure { filter: drop-shadow(0 0 2px var(--accent-primary)); }
        .wonderwoman-lasso { position: absolute; left: 14px; top: -10px; filter: drop-shadow(0 0 3px rgba(255,207,64,0.8)); }
        .wonderwoman-loop { transform-box: fill-box; transform-origin: 24px 15px; animation: wonderwoman-spin 1.4s linear infinite; }
        .wonderwoman-spark { animation: wonderwoman-pulse 0.9s ease-in-out infinite; }
        .wonderwoman-bracelet { transform-box: fill-box; transform-origin: 16px 22px; animation: wonderwoman-ting 2.4s ease-in-out infinite; }
        @keyframes wonderwoman-across {
          0% { transform: translateX(-20vw); }
          24% { transform: translateX(118vw); }
          100% { transform: translateX(118vw); }
        }
        @keyframes wonderwoman-spin { to { transform: rotateY(360deg); } }
        @keyframes wonderwoman-pulse { 0%, 100% { opacity: 0.4; transform: scale(0.8); } 50% { opacity: 1; transform: scale(1.35); } }
        @keyframes wonderwoman-ting { 0%, 70%, 100% { opacity: 0; transform: scale(0.6); } 78% { opacity: 1; transform: scale(1.3); } 86% { opacity: 0.5; } }
        ${reducedMotion(`
          .wonderwoman-run { animation: none; transform: translateX(34vw); }
          .wonderwoman-loop, .wonderwoman-spark, .wonderwoman-bracelet { animation: none; }
          .wonderwoman-bracelet { opacity: 0; }
        `)}
      `}</style>
    </div>
  );
}
