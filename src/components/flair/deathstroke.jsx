// Deathstroke flair module. Each flair module exports:
//   id        — the theme id it belongs to
//   LogoMark  — a 24x24 header glyph (swaps the Textpad pen when active)
//   Flair     — an absolute, pointer-events:none overlay with themed decoration
// The shared .flair-lane wrapper clips this to the header band and paints it
// behind the controls, so the module only fills the lane (via rootCss) and keeps
// every moving part inside the ~50px band on a pass/rest rhythm.

import { rootCss, reducedMotion } from './_shared';

export const id = 'deathstroke';

export function LogoMark() {
  return (
    <svg className="logo-mark" width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <rect x="3" y="3" width="18" height="18" rx="5" fill="var(--accent-primary)" />
      {/* split mask: orange left, black right */}
      <path d="M12 4.5 Q6 5 5.5 11 Q5.5 17 12 19.5 Z" fill="#e8701a" />
      <path d="M12 4.5 Q18 5 18.5 11 Q18.5 17 12 19.5 Z" fill="#17171a" />
      {/* single eye on the orange side */}
      <ellipse cx="9" cy="10.4" rx="1.9" ry="1.2" fill="#17171a" />
      <ellipse cx="9" cy="10.4" rx="0.8" ry="0.6" fill="#ffd9b0" />
    </svg>
  );
}

// Clean two-tone split mask, rendered ~26px as a static watermark.
function DeathstrokeMask() {
  return (
    <svg width="26" height="26" viewBox="0 0 48 48" aria-hidden="true">
      <path d="M24 4 Q9 5 8 24 Q8 40 24 45 Z" fill="#e8701a" />
      <path d="M24 4 Q39 5 40 24 Q40 40 24 45 Z" fill="#17171a" />
      {/* single eye slit on the orange half */}
      <ellipse cx="16" cy="21" rx="4.2" ry="2.5" fill="#17171a" />
      <ellipse cx="16" cy="21" rx="1.9" ry="1.1" fill="#ffd9b0" />
    </svg>
  );
}

// Clean two-tone (orange/black) figure, ~30px tall, with a slashing sword.
function DeathstrokeFigure() {
  return (
    <svg width="52" height="32" viewBox="0 0 52 32" aria-hidden="true">
      {/* speed streaks */}
      <path d="M0 16 L13 15" stroke="#3a4a5a" strokeWidth="2.2" strokeLinecap="round" opacity="0.6" />
      <path d="M2 21 L12 20.5" stroke="#e8701a" strokeWidth="1.5" strokeLinecap="round" opacity="0.6" />
      {/* trailing leg */}
      <path d="M31 22 L24 31 L27 31 L34 24 Z" fill="#17171a" />
      {/* leading leg */}
      <path d="M39 22 L49 28 L47 31 L37 25 Z" fill="#17171a" />
      {/* torso silhouette (black) */}
      <path d="M31 12 L43 13 L41 24 L29 23 Z" fill="#17171a" />
      {/* orange strap + belt accents */}
      <path d="M32 13 L40 22" stroke="#e8701a" strokeWidth="1.5" strokeLinecap="round" />
      <rect x="30" y="20.5" width="11" height="2.3" rx="0.6" fill="#e8701a" />
      {/* arm to sword hand */}
      <path d="M40 15 L45 12 L46 14 L41 17 Z" fill="#17171a" />
      {/* split-mask head (orange front / black back) */}
      <g transform="translate(37 9)">
        <circle cx="0" cy="0" r="6.4" fill="#17171a" />
        <path d="M0 -6.4 A6.4 6.4 0 0 0 0 6.4 Z" fill="#e8701a" />
        <ellipse cx="-3.4" cy="-1" rx="1.7" ry="1" fill="#17171a" />
        <ellipse cx="-3.4" cy="-1" rx="0.7" ry="0.5" fill="#ffd9b0" />
      </g>
      {/* sword group — slashes about the hand in the empty middle */}
      <g className="deathstroke-sword">
        <rect x="41" y="12.5" width="4.4" height="3" rx="1" fill="#e8701a" />
        <path d="M43 15 L56 2 L58 4 L45 17 Z" fill="#c9d2da" />
        <path d="M43 15 L56 2 L57 3 L44 16 Z" fill="#eef4f9" />
      </g>
    </svg>
  );
}

export function Flair() {
  return (
    <div className="deathstroke-flair" aria-hidden="true">
      <div className="deathstroke-mask-mark"><DeathstrokeMask /></div>
      <div className="deathstroke-dash">
        <div className="deathstroke-lean"><DeathstrokeFigure /></div>
      </div>
      <style>{`${rootCss(id)}
        .deathstroke-mask-mark { position: absolute; top: 12px; left: 50%; margin-left: -13px; opacity: 0.1; }
        .deathstroke-dash { position: absolute; top: 9px; left: 0; opacity: 0; will-change: transform; filter: drop-shadow(0 0 2px var(--accent-primary)); animation: deathstroke-dash 24s ease-in-out infinite; }
        .deathstroke-lean { transform: skewX(-6deg); }
        /* Slash pivots at the hand; peaks mid-pass while the figure is centered,
           so the blade swings only through the empty middle. */
        .deathstroke-sword { transform-origin: 44px 15px; animation: deathstroke-slash 24s ease-in-out infinite; }
        @keyframes deathstroke-dash {
          0% { transform: translateX(-18vw); opacity: 0; }
          4% { opacity: 0.82; }
          6% { transform: translateX(-8vw); }
          38% { transform: translateX(106vw); opacity: 0.82; }
          42% { transform: translateX(114vw); opacity: 0; }
          100% { transform: translateX(114vw); opacity: 0; }
        }
        @keyframes deathstroke-slash {
          0%, 16% { transform: rotate(0deg); }
          20% { transform: rotate(-16deg); }
          24% { transform: rotate(18deg); }
          28% { transform: rotate(0deg); }
          100% { transform: rotate(0deg); }
        }
        ${reducedMotion(`
          .deathstroke-dash { animation: none; opacity: 0.82; transform: translateX(46vw); }
          .deathstroke-sword { animation: none; }
        `)}
      `}</style>
    </div>
  );
}
