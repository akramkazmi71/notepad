// Deadpool flair module. Each flair module exports:
//   id        — the theme id it belongs to
//   LogoMark  — a 24x24 header glyph (swaps the Textpad pen when active)
//   Flair     — an absolutely-positioned, pointer-events:none overlay that
//               animates within the header band and rests between passes.
// Everything is self-contained (inline SVG + a scoped <style> block whose
// classes/keyframes are prefixed with the id), so modules never collide.

import { rootCss, reducedMotion } from './_shared';

export const id = 'deadpool';

export function LogoMark() {
  return (
    <svg className="logo-mark" width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <rect x="3" y="3" width="18" height="18" rx="5" fill="#b01818" />
      <path d="M8 9 Q10 7.5 11 10 Q11.4 11.4 9.4 12.2 Q7.6 11 8 9 Z" fill="#141414" />
      <path d="M16 9 Q14 7.5 13 10 Q12.6 11.4 14.6 12.2 Q16.4 11 16 9 Z" fill="#141414" />
    </svg>
  );
}

export function Flair() {
  return (
    <div className="deadpool-flair" aria-hidden="true">
      {/* peeks DOWN from the top edge, in the empty middle of the header */}
      <div className="deadpool-stage">
        <svg className="deadpool-figure" width="54" height="50" viewBox="0 0 54 50" aria-hidden="true">
          {/* twin katanas crossed behind the head */}
          <g className="deadpool-katanas" stroke="#141414" strokeWidth="1.6" strokeLinecap="round">
            <line x1="8" y1="40" x2="46" y2="4" stroke="#e6e9ee" strokeWidth="2.4" />
            <line x1="46" y1="40" x2="8" y2="4" stroke="#e6e9ee" strokeWidth="2.4" />
            <line x1="6" y1="42" x2="12" y2="36" />
            <line x1="48" y1="42" x2="42" y2="36" />
          </g>
          {/* masked head */}
          <g transform="translate(13 10)">
            <circle cx="14" cy="14" r="13" fill="#b01818" stroke="#7d0f0f" strokeWidth="0.8" />
            <path d="M6 11 Q11 8 13.4 13 Q13.8 16 9.6 16.8 Q5.4 15 6 11 Z" fill="#141414" />
            <path d="M22 11 Q17 8 14.6 13 Q14.2 16 18.4 16.8 Q22.6 15 22 11 Z" fill="#141414" />
            <circle cx="9.5" cy="12.6" r="1.1" fill="#fff" opacity="0.85" />
            <circle cx="18.5" cy="12.6" r="1.1" fill="#fff" opacity="0.85" />
            <path d="M8 20 Q14 23 20 20" stroke="#141414" strokeWidth="1.2" fill="none" strokeLinecap="round" />
          </g>
        </svg>
        {/* short-lived speech bubble, placed in empty space beside the head */}
        <div className="deadpool-bubble">
          <svg width="74" height="28" viewBox="0 0 74 28" aria-hidden="true">
            <path d="M6 2 H68 Q72 2 72 6 V18 Q72 22 68 22 H20 L12 27 L14 22 H6 Q2 22 2 18 V6 Q2 2 6 2 Z" fill="#fff" stroke="#141414" strokeWidth="1.4" />
            <text x="37" y="15" textAnchor="middle" fontSize="8.5" fontWeight="700" fill="#141414" fontFamily="sans-serif">Max effort!</text>
          </svg>
        </div>
      </div>
      <style>{`${rootCss(id)}
        .deadpool-stage { position: absolute; top: 0; left: 50%; margin-left: -27px; }
        .deadpool-figure { display: block; opacity: 0; filter: drop-shadow(0 0 2px var(--accent-primary)); animation: deadpool-peek 26s ease-in-out infinite; }
        .deadpool-bubble { position: absolute; top: 8px; left: 58px; opacity: 0; animation: deadpool-pop 26s ease-in-out infinite; }
        @keyframes deadpool-peek { 0% { opacity: 0; transform: translateY(-54px) rotate(-2deg); } 8% { opacity: 0.85; transform: translateY(0) rotate(0deg); } 14% { transform: translateY(2px) rotate(2deg); } 20% { transform: translateY(0) rotate(-2deg); } 26% { opacity: 0.85; transform: translateY(2px) rotate(1deg); } 32% { opacity: 0; transform: translateY(-54px) rotate(-2deg); } 100% { opacity: 0; transform: translateY(-54px); } }
        @keyframes deadpool-pop { 0%, 12% { opacity: 0; transform: scale(0.5); } 16% { opacity: 0.95; transform: scale(1); } 26% { opacity: 0.95; transform: scale(1); } 30% { opacity: 0; transform: scale(0.6); } 100% { opacity: 0; transform: scale(0.6); } }
        ${reducedMotion(`
          .deadpool-figure { animation: none; opacity: 0.85; transform: translateY(0); }
          .deadpool-bubble { animation: none; opacity: 0.95; transform: scale(1); }
        `)}
      `}</style>
    </div>
  );
}
