// Iron Man flair module. Each flair module exports:
//   id        — the theme id it belongs to
//   LogoMark  — a 24x24 header glyph (swaps the Textpad pen when active)
//   Flair     — an absolute, pointer-events:none overlay with themed decoration
// The shared .flair-lane wrapper clips this to the header band and paints it
// behind the controls, so the module only fills the lane (via rootCss) and keeps
// every moving part inside the ~50px band on a pass/rest rhythm.

import { rootCss, reducedMotion } from './_shared';

export const id = 'ironman';

export function LogoMark() {
  return (
    <svg className="logo-mark" width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <rect x="3" y="3" width="18" height="18" rx="5" fill="var(--accent-primary)" />
      <path d="M12 5.5 L16.5 7.5 L16 13 Q12 18.5 12 18.5 Q12 18.5 8 13 L7.5 7.5 Z" fill="#f5b324" />
      <path d="M9.4 10.2 L11.2 10.9 L10.6 12.1 Z" fill="#7fd7ff" />
      <path d="M14.6 10.2 L12.8 10.9 L13.4 12.1 Z" fill="#7fd7ff" />
      <path d="M10.4 14 L13.6 14 L12 16.2 Z" fill="#b11313" />
    </svg>
  );
}

// Static, crisp arc-reactor watermark parked in the empty middle of the band.
function ArcReactor() {
  return (
    <svg className="ironman-reactor" width="26" height="26" viewBox="0 0 54 54" aria-hidden="true">
      <circle cx="27" cy="27" r="18" fill="none" stroke="#7fd7ff" strokeWidth="1.4" />
      <circle cx="27" cy="27" r="12" fill="none" stroke="#7fd7ff" strokeWidth="1" />
      <g stroke="#7fd7ff" strokeWidth="1.1">
        <path d="M27 9 L27 15" />
        <path d="M27 39 L27 45" />
        <path d="M9 27 L15 27" />
        <path d="M39 27 L45 27" />
        <path d="M14.3 14.3 L18.5 18.5" />
        <path d="M35.5 35.5 L39.7 39.7" />
        <path d="M39.7 14.3 L35.5 18.5" />
        <path d="M18.5 35.5 L14.3 39.7" />
      </g>
      <circle cx="27" cy="27" r="6" fill="#7fd7ff" />
      <circle cx="27" cy="27" r="3" fill="#eaffff" />
    </svg>
  );
}

// Flying figure, rendered ~28px tall so it is centered in the band.
function IronManFigure() {
  return (
    <svg width="46" height="29" viewBox="0 0 64 40" aria-hidden="true">
      {/* jet trails from boots (behind) */}
      <path d="M2 30 Q14 29 22 27" stroke="#7fd7ff" strokeWidth="3.2" strokeLinecap="round" fill="none" opacity="0.85" />
      <path d="M4 34 Q16 33 24 31" stroke="#eaffff" strokeWidth="1.6" strokeLinecap="round" fill="none" opacity="0.9" />
      {/* jet trails from hand repulsor */}
      <path d="M6 16 Q18 15 28 15" stroke="#7fd7ff" strokeWidth="2.6" strokeLinecap="round" fill="none" opacity="0.8" />
      {/* torso armor */}
      <path d="M30 12 Q40 9 50 14 L52 24 Q42 30 32 27 Z" fill="#b11313" />
      <path d="M33 14 Q40 12 47 15 L48 22 Q40 26 34 24 Z" fill="#f5b324" />
      {/* chest reactor */}
      <circle cx="41" cy="18.5" r="3" fill="#7fd7ff" />
      <circle cx="41" cy="18.5" r="1.4" fill="#eaffff" />
      {/* outstretched arm + hand repulsor */}
      <path d="M32 17 L22 15.5 L21 18 L30 20 Z" fill="#f5b324" />
      <circle cx="21.5" cy="16.5" r="2.4" fill="#7fd7ff" />
      <circle cx="21.5" cy="16.5" r="1.1" fill="#eaffff" />
      {/* trailing leg + boot */}
      <path d="M34 25 L26 30 L28 33 L37 29 Z" fill="#b11313" />
      <circle cx="26" cy="30.5" r="2" fill="#7fd7ff" />
      {/* head/faceplate */}
      <path d="M50 11 Q57 10 58 15 Q57 21 50 20 Q48 15 50 11 Z" fill="#f5b324" />
      <path d="M51.5 14 L55 14.4 L54.6 15.8 L51.6 15.5 Z" fill="#7fd7ff" />
    </svg>
  );
}

export function Flair() {
  return (
    <div className="ironman-flair" aria-hidden="true">
      <div className="ironman-reactor-mark"><ArcReactor /></div>
      <div className="ironman-fly">
        <div className="ironman-bob"><IronManFigure /></div>
      </div>
      <style>{`${rootCss(id)}
        .ironman-reactor-mark { position: absolute; top: 12px; left: 50%; margin-left: -13px; opacity: 0.1; }
        .ironman-fly { position: absolute; top: 10px; left: 0; opacity: 0; will-change: transform; filter: drop-shadow(0 0 2px var(--accent-primary)); animation: ironman-across 24s ease-in-out infinite; }
        .ironman-bob { transform: rotate(-8deg); animation: ironman-bob 2.2s ease-in-out infinite; }
        @keyframes ironman-across {
          0% { transform: translateX(-16vw); opacity: 0; }
          4% { opacity: 0.82; }
          6% { transform: translateX(-8vw); }
          38% { transform: translateX(104vw); opacity: 0.82; }
          42% { transform: translateX(112vw); opacity: 0; }
          100% { transform: translateX(112vw); opacity: 0; }
        }
        @keyframes ironman-bob {
          0%, 100% { transform: rotate(-8deg) translateY(0); }
          50% { transform: rotate(-10deg) translateY(2px); }
        }
        ${reducedMotion(`
          .ironman-fly { animation: none; opacity: 0.82; transform: translateX(46vw); }
          .ironman-bob { animation: none; }
        `)}
      `}</style>
    </div>
  );
}
