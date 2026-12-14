// Darkseid flair module. Each flair module exports:
//   id        — the theme id it belongs to
//   LogoMark  — a 24x24 header glyph (swaps the Textpad pen when active)
//   Flair     — a pointer-events:none overlay (clipped to the header band)
// Everything is self-contained (inline SVG + a scoped <style> block whose
// classes/keyframes are prefixed with the id), so modules never collide.

import { rootCss, reducedMotion } from './_shared';

export const id = 'darkseid';

export function LogoMark() {
  return (
    <svg className="logo-mark" width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      {/* clean red Omega (Ω) */}
      <path d="M7 18.5 L10.4 18.5 Q6 15 6 10.3 Q6 4.5 12 4.5 Q18 4.5 18 10.3 Q18 15 13.6 18.5 L17 18.5"
            stroke="#ff3b2f" strokeWidth="2.4" fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function OmegaCore() {
  return (
    <svg className="darkseid-omega" width="40" height="44" viewBox="0 0 40 44" aria-hidden="true">
      {/* Omega symbol — glows in over the empty header middle */}
      <path d="M9 34 L14 34 Q7 29 7 19 Q7 6 20 6 Q33 6 33 19 Q33 29 26 34 L31 34"
            stroke="#ff3b2f" strokeWidth="4" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      {/* twin eye-glows at the band's vertical centre — the beam origins */}
      <ellipse className="darkseid-eye" cx="16" cy="22" rx="2.2" ry="1.5" fill="#ffd0c8" />
      <ellipse className="darkseid-eye" cx="24" cy="22" rx="2.2" ry="1.5" fill="#ffd0c8" />
    </svg>
  );
}

export function Flair() {
  const reduce = `
    .darkseid-core { animation: none; opacity: 0.7; }
    .darkseid-eye { animation: none; opacity: 1; }
    .darkseid-beam-l, .darkseid-beam-r { animation: none; opacity: 0.4; transform: scaleX(1); }
  `;
  return (
    <div className="darkseid-flair" aria-hidden="true">
      <div className="darkseid-core"><OmegaCore /></div>
      <span className="darkseid-beam darkseid-beam-l" />
      <span className="darkseid-beam darkseid-beam-r" />
      <style>{`
        ${rootCss(id)}
        .darkseid-core { position: absolute; left: 50%; top: 50%; margin-left: -20px; margin-top: -22px; opacity: 0; animation: darkseid-reveal 24s ease-in-out infinite; }
        .darkseid-omega { filter: drop-shadow(0 0 2px var(--accent-primary)); }
        .darkseid-eye { animation: darkseid-eyeglow 24s ease-in-out infinite; }
        .darkseid-beam { position: absolute; top: calc(50% - 1.5px); height: 3px; width: 42%; opacity: 0; filter: drop-shadow(0 0 2px var(--accent-primary)); }
        .darkseid-beam-r { left: 50%; transform-origin: left center; background: linear-gradient(to right, rgba(255,59,47,0.95), rgba(255,59,47,0)); animation: darkseid-beam-r 24s ease-in-out infinite; }
        .darkseid-beam-l { right: 50%; transform-origin: right center; background: linear-gradient(to left, rgba(255,59,47,0.95), rgba(255,59,47,0)); animation: darkseid-beam-l 24s ease-in-out infinite; }
        @keyframes darkseid-reveal {
          0%, 4% { opacity: 0; }
          10% { opacity: 0.82; }
          30% { opacity: 0.82; }
          36% { opacity: 0; }
          100% { opacity: 0; }
        }
        @keyframes darkseid-eyeglow {
          0%, 8% { opacity: 0.3; }
          14% { opacity: 1; }
          30% { opacity: 1; }
          36% { opacity: 0.3; }
          100% { opacity: 0.3; }
        }
        @keyframes darkseid-beam-r {
          0%, 10% { transform: scaleX(0) rotate(0deg); opacity: 0; }
          16% { transform: scaleX(1) rotate(0deg); opacity: 0.8; }
          22% { transform: scaleX(1) rotate(-7deg); opacity: 0.8; }
          28% { transform: scaleX(1) rotate(7deg); opacity: 0.8; }
          33% { transform: scaleX(1) rotate(0deg); opacity: 0; }
          100% { transform: scaleX(0) rotate(0deg); opacity: 0; }
        }
        @keyframes darkseid-beam-l {
          0%, 10% { transform: scaleX(0) rotate(0deg); opacity: 0; }
          16% { transform: scaleX(1) rotate(0deg); opacity: 0.8; }
          22% { transform: scaleX(1) rotate(7deg); opacity: 0.8; }
          28% { transform: scaleX(1) rotate(-7deg); opacity: 0.8; }
          33% { transform: scaleX(1) rotate(0deg); opacity: 0; }
          100% { transform: scaleX(0) rotate(0deg); opacity: 0; }
        }
        ${reducedMotion(reduce)}
      `}</style>
    </div>
  );
}
