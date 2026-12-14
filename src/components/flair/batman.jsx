// Batman flair module. Each flair module exports:
//   id        — the theme id it belongs to
//   LogoMark  — a 24x24 header glyph (swaps the Textpad pen when active)
//   Flair     — a pointer-events:none overlay that animates inside the header band
// A rim-lit Batman glides across the header on a slow single pass, his cape
// spread like wings, crossing a crisp Bat-signal disc in the empty middle.

import { rootCss, reducedMotion } from './_shared';

export const id = 'batman';

// Shared bat emblem path (scalloped wings), drawn around a 24-wide box.
const BAT_EMBLEM =
  'M12 7 C13 10 14 10.5 16 10 C15.6 11 16.4 11.8 18 11.6 C16.6 12.4 16 13.6 16.4 15 ' +
  'C14.8 14.4 13.4 14.8 12 16.4 C10.6 14.8 9.2 14.4 7.6 15 C8 13.6 7.4 12.4 6 11.6 ' +
  'C7.6 11.8 8.4 11 8 10 C10 10.5 11 10 12 7 Z';

export function LogoMark() {
  return (
    <svg className="logo-mark" width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <rect x="3" y="3" width="18" height="18" rx="6" fill="#ffd21f" />
      <path d={BAT_EMBLEM} fill="#0e0e12" />
    </svg>
  );
}

// The Bat-signal: a crisp pale disc with the emblem, parked in the middle.
function Signal() {
  return (
    <svg className="batman-signal" width="42" height="42" viewBox="0 0 42 42" aria-hidden="true">
      <circle cx="21" cy="21" r="19" fill="#ffd21f" opacity="0.1" />
      <circle cx="21" cy="21" r="19" fill="none" stroke="#ffd21f" strokeWidth="1" opacity="0.3" />
      <g transform="translate(9 9) scale(1)">
        <path d={BAT_EMBLEM} fill="#0e0e12" opacity="0.35" />
      </g>
    </svg>
  );
}

// Gliding Batman: cowl + spread, scalloped cape, rim-lit silhouette.
function Glider() {
  return (
    <svg className="batman-glider" width="72" height="34" viewBox="0 0 72 34" aria-hidden="true">
      <path
        className="batman-wings"
        d="M36 13 C43 10 50 10 57 12 L68 13 C62 16 61 16 63 19 L56 18 C57 21 57 22 59 25 L51 22
           C51 25 52 26 53 29 L44 24 L36 30 L28 24 L19 29 C20 26 21 25 21 22 L13 25
           C15 22 15 21 16 18 L9 19 C11 16 10 16 4 13 L15 12 C22 10 29 10 36 13 Z"
        fill="#0e0e12"
        stroke="#ffd21f"
        strokeWidth="0.8"
        strokeLinejoin="round"
      />
      <path
        d="M32 13 Q32 8.5 33.4 8.5 L34 3.5 L35.4 8.2 Q36 7.8 36.6 8.2 L37.2 3.5 L38 8.5 Q39.6 8.5 39.6 13 Q36 15.4 32 13 Z"
        fill="#0e0e12"
        stroke="#ffd21f"
        strokeWidth="0.7"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function Flair() {
  return (
    <div className="batman-flair" aria-hidden="true">
      <div className="batman-signal-wrap">
        <Signal />
      </div>
      <div className="batman-glide">
        <div className="batman-bob">
          <Glider />
        </div>
      </div>
      <style>{`
        ${rootCss(id)}
        .batman-signal-wrap { position: absolute; top: 4px; left: 50%; transform: translateX(-50%); animation: batman-pulse 18s ease-in-out infinite; }
        .batman-glide { position: absolute; top: 8px; left: 0; will-change: transform; animation: batman-glide 18s ease-in-out infinite; }
        .batman-bob { animation: batman-bob 2.6s ease-in-out infinite; }
        .batman-glider { display: block; filter: drop-shadow(0 0 2.5px var(--accent-primary)); }
        .batman-wings { transform-box: fill-box; transform-origin: 36px 13px; animation: batman-flap 1.5s ease-in-out infinite; }
        @keyframes batman-glide {
          0%   { transform: translateX(-16vw); opacity: 0; }
          6%   { opacity: 1; }
          44%  { transform: translateX(116vw); opacity: 1; }
          48%  { opacity: 0; }
          100% { transform: translateX(116vw); opacity: 0; }
        }
        @keyframes batman-bob { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-3px); } }
        @keyframes batman-flap { 0%, 100% { transform: scaleY(1); } 50% { transform: scaleY(0.9); } }
        @keyframes batman-pulse { 0%, 38%, 100% { opacity: 0.5; } 20% { opacity: 1; } }
        ${reducedMotion(`
          .batman-glide { animation: none; transform: translateX(44vw); opacity: 1; }
          .batman-bob, .batman-wings { animation: none; }
          .batman-signal-wrap { animation: none; opacity: 0.7; }
        `)}
      `}</style>
    </div>
  );
}
