// Thor flair module. Each flair module exports:
//   id        — the theme id it belongs to
//   LogoMark  — a 24x24 header glyph (swaps the Textpad pen when active)
//   Flair     — an absolute, pointer-events:none overlay with themed decoration
// The shared .flair-lane wrapper clips this to the header band and paints it
// behind the controls, so the module only fills the lane (via rootCss) and keeps
// every moving part inside the ~50px band on a pass/rest rhythm.

import { rootCss, reducedMotion } from './_shared';

export const id = 'thor';

export function LogoMark() {
  return (
    <svg className="logo-mark" width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <rect x="3" y="3" width="18" height="18" rx="5" fill="var(--accent-primary)" />
      <rect x="7" y="6.5" width="10" height="6" rx="1.4" fill="#c7ccd4" />
      <rect x="7" y="6.5" width="10" height="2.2" rx="1" fill="#eef1f5" />
      <rect x="11" y="12.5" width="2" height="6" rx="1" fill="#6b4a2b" />
      <path d="M12.5 12.5 L10.5 15.5 L12 15.5 L10 18.5" stroke="#5aa9ff" strokeWidth="0.9" fill="none" strokeLinejoin="round" />
    </svg>
  );
}

// Short lightning bolt routed through the empty middle of the band.
function LightningStrike({ pos }) {
  return (
    <svg className={`thor-bolt thor-bolt-${pos}`} width="14" height="28" viewBox="0 0 20 30" aria-hidden="true">
      <path d="M11 0 L4 14 L9 14 L3 30 L17 11 L11 11 L15 0 Z" fill="#5aa9ff" stroke="#eaf4ff" strokeWidth="1" strokeLinejoin="round" />
    </svg>
  );
}

// Mjolnir rendered ~30px tall so handle and head sit fully inside the band.
function Mjolnir() {
  return (
    <svg width="39" height="30" viewBox="0 0 60 46" aria-hidden="true">
      {/* trailing lightning */}
      <path d="M0 20 L10 18 L4 24 L16 22" stroke="#5aa9ff" strokeWidth="2.2" fill="none" strokeLinecap="round" strokeLinejoin="round" opacity="0.85" />
      <path d="M2 28 L12 27 L7 31 L18 30" stroke="#eaf4ff" strokeWidth="1.4" fill="none" strokeLinecap="round" strokeLinejoin="round" opacity="0.8" />
      {/* hammer head */}
      <rect x="22" y="8" width="30" height="20" rx="3" fill="#c7ccd4" stroke="#8a9099" strokeWidth="1.5" />
      <rect x="22" y="8" width="30" height="6" rx="3" fill="#eef1f5" />
      <rect x="24" y="16" width="26" height="2" fill="#9aa0a8" />
      {/* handle */}
      <rect x="34" y="28" width="6" height="16" rx="2" fill="#6b4a2b" />
      <rect x="34" y="28" width="6" height="3" fill="#8a5f38" />
      {/* leather wraps */}
      <rect x="34" y="33" width="6" height="1.6" fill="#4d3620" />
      <rect x="34" y="37" width="6" height="1.6" fill="#4d3620" />
      <circle cx="37" cy="45" r="2.4" fill="#c7ccd4" />
    </svg>
  );
}

export function Flair() {
  return (
    <div className="thor-flair" aria-hidden="true">
      <LightningStrike pos="a" />
      <LightningStrike pos="b" />
      <div className="thor-fly">
        <div className="thor-bob"><Mjolnir /></div>
      </div>
      <style>{`${rootCss(id)}
        /* Bolts strike only in the empty middle (42% / 56%), off the logo and buttons. */
        .thor-bolt { position: absolute; top: 3px; opacity: 0; transform-origin: top center; filter: drop-shadow(0 0 2px var(--accent-primary)); }
        .thor-bolt-a { left: 42%; animation: thor-flash-a 18s ease-out infinite; }
        .thor-bolt-b { left: 56%; animation: thor-flash-b 18s ease-out infinite; }
        .thor-fly { position: absolute; top: 10px; left: 0; opacity: 0; will-change: transform; filter: drop-shadow(0 0 2px var(--accent-primary)); animation: thor-across 24s ease-in-out infinite; }
        .thor-bob { animation: thor-bob 2s ease-in-out infinite; }
        @keyframes thor-across {
          0% { transform: translateX(-16vw); opacity: 0; }
          4% { opacity: 0.82; }
          6% { transform: translateX(-8vw); }
          38% { transform: translateX(104vw); opacity: 0.82; }
          42% { transform: translateX(112vw); opacity: 0; }
          100% { transform: translateX(112vw); opacity: 0; }
        }
        @keyframes thor-bob {
          0%, 100% { transform: translateY(0) rotate(-4deg); }
          50% { transform: translateY(3px) rotate(4deg); }
        }
        @keyframes thor-flash-a {
          0%, 10% { opacity: 0; transform: scaleY(0.6); }
          12% { opacity: 0.85; transform: scaleY(1); }
          15% { opacity: 0.12; }
          17% { opacity: 0.75; }
          21% { opacity: 0; transform: scaleY(1); }
          100% { opacity: 0; }
        }
        @keyframes thor-flash-b {
          0%, 15% { opacity: 0; transform: scaleY(0.6); }
          17% { opacity: 0.8; transform: scaleY(1); }
          20% { opacity: 0.1; }
          23% { opacity: 0.7; }
          27% { opacity: 0; transform: scaleY(1); }
          100% { opacity: 0; }
        }
        ${reducedMotion(`
          .thor-fly { animation: none; opacity: 0.82; transform: translateX(46vw); }
          .thor-bob { animation: none; }
          .thor-bolt { animation: none; opacity: 0.2; }
        `)}
      `}</style>
    </div>
  );
}
