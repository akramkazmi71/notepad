// Joker flair module. Each flair module exports:
//   id        — the theme id it belongs to
//   LogoMark  — a 24x24 header glyph (swaps the Textpad pen when active)
//   Flair     — an absolutely-positioned, pointer-events:none overlay that
//               animates within the header band and rests between passes.
// Everything is self-contained (inline SVG + a scoped <style> block whose
// classes/keyframes are prefixed with the id), so modules never collide.

import { rootCss, reducedMotion } from './_shared';

export const id = 'joker';

export function LogoMark() {
  return (
    <svg className="logo-mark" width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <rect x="3" y="3" width="18" height="18" rx="5" fill="var(--accent-primary)" />
      <text x="6.4" y="8.6" fontFamily="Georgia, serif" fontWeight="700" fontSize="4.4" fill="#fff">J</text>
      <path d="M7 13 Q12 18.5 17 13 Q12 15.5 7 13 Z" fill="#3fbf52" />
      <path d="M8 13.6 L9 15 M10 14.3 L10.6 15.8 M12 14.5 L12 16 M14 14.3 L13.4 15.8 M16 13.6 L15 15" stroke="#1f7a2c" strokeWidth="0.5" strokeLinecap="round" />
    </svg>
  );
}

export function Flair() {
  // ONE gag per cycle: a single Joker card flicks across the empty middle of
  // the lane, spins, then the lane rests. No face, no text, nothing over the
  // left logo or the right-hand controls.
  return (
    <div className="joker-flair" aria-hidden="true">
      <div className="joker-fling">
        <svg className="joker-card" width="30" height="42" viewBox="0 0 34 48" aria-hidden="true">
          <rect x="1" y="1" width="32" height="46" rx="4" fill="#fdfdf6" stroke="#7a3ea8" strokeWidth="1.4" />
          <text x="4" y="11" fontFamily="Georgia, serif" fontWeight="700" fontSize="7" fill="#7a3ea8">J</text>
          <text x="30" y="43" fontFamily="Georgia, serif" fontWeight="700" fontSize="7" fill="#7a3ea8" textAnchor="end" transform="rotate(180 30 40)">J</text>
          <path d="M17 16 L22 24 L17 32 L12 24 Z" fill="#3fbf52" />
          <path d="M17 18 L20 24 L17 30 L14 24 Z" fill="#7a3ea8" />
          <circle cx="17" cy="24" r="1.6" fill="#e8355f" />
        </svg>
      </div>
      <style>{`${rootCss(id)}
        .joker-fling { position: absolute; top: 50%; left: 34%; margin-top: -21px; opacity: 0; will-change: transform; animation: joker-fling 30s ease-in-out infinite; }
        .joker-card { display: block; filter: drop-shadow(0 0 2px var(--accent-primary)); animation: joker-spin 1.1s linear infinite; }
        @keyframes joker-fling { 0% { opacity: 0; transform: translateX(-10px) translateY(6px); } 6% { opacity: 0.8; } 14% { transform: translateX(14vw) translateY(-4px); } 22% { opacity: 0.8; transform: translateX(26vw) translateY(4px); } 28% { opacity: 0; transform: translateX(30vw) translateY(-2px); } 100% { opacity: 0; transform: translateX(30vw); } }
        @keyframes joker-spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }
        ${reducedMotion(`
          .joker-fling { animation: none; opacity: 0.8; transform: translateX(13vw); }
          .joker-card { animation: none; }
        `)}
      `}</style>
    </div>
  );
}
