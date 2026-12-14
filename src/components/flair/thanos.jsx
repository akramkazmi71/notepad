// Thanos flair module. Each flair module exports:
//   id        — the theme id it belongs to
//   LogoMark  — a 24x24 header glyph (swaps the Textpad pen when active)
//   Flair     — a pointer-events:none overlay (clipped to the header band)
// Everything is self-contained (inline SVG + a scoped <style> block whose
// classes/keyframes are prefixed with the id), so modules never collide.

import { rootCss, reducedMotion } from './_shared';

export const id = 'thanos';

export function LogoMark() {
  return (
    <svg className="logo-mark" width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      {/* gold fist */}
      <path d="M4 13 Q12 18 20 13 L19 17 Q12 20.5 5 17 Z" fill="#f5b324" />
      {/* six Infinity Stones in a row across the knuckles */}
      <circle cx="5.5" cy="10" r="1.7" fill="#8a3ffb" />
      <circle cx="9" cy="9.2" r="1.7" fill="#f5e23a" />
      <circle cx="12.4" cy="9" r="1.7" fill="#2fd45a" />
      <circle cx="15.8" cy="9.2" r="1.7" fill="#3f8bff" />
      <circle cx="8" cy="12.6" r="1.7" fill="#ff3b4e" />
      <circle cx="13.6" cy="12.6" r="1.7" fill="#ff8a1e" />
    </svg>
  );
}

function Gauntlet() {
  const stones = [
    { cx: 25, cy: 18, c: '#8a3ffb', d: 0 },
    { cx: 31, cy: 16.5, c: '#f5e23a', d: 0.5 },
    { cx: 37, cy: 16.5, c: '#2fd45a', d: 1.0 },
    { cx: 43, cy: 18, c: '#3f8bff', d: 1.5 },
    { cx: 30, cy: 24, c: '#ff3b4e', d: 2.0 },
    { cx: 38, cy: 24, c: '#ff8a1e', d: 2.5 },
  ];
  return (
    <svg width="38" height="30" viewBox="0 0 60 48" aria-hidden="true">
      {/* forearm */}
      <path d="M6 30 L20 22 L26 30 L16 40 Z" fill="#c98e1e" />
      {/* gold fist */}
      <path d="M18 14 Q34 8 48 16 Q52 24 48 32 Q34 40 20 34 Q14 24 18 14 Z" fill="#f5b324" />
      <path d="M22 17 Q34 12 45 18 Q48 24 45 30 Q34 36 24 31 Q20 23 22 17 Z" fill="#d79a1f" />
      <path d="M24 16 L26 33 M30 14 L31 35 M36 14 L37 35 M42 16 L43 33" stroke="#b9821a" strokeWidth="1.2" fill="none" />
      {/* six stones that light in sequence */}
      {stones.map((s, i) => (
        <circle key={i} className="thanos-stone" cx={s.cx} cy={s.cy} r="2.3" fill={s.c}
                style={{ animationDelay: s.d + 's', color: s.c }} />
      ))}
      {/* snapping thumb + finger */}
      <g className="thanos-snap">
        <path d="M46 20 Q55 18 57 24 Q55 29 48 27 Z" fill="#f5b324" />
      </g>
      {/* snap flash */}
      <circle className="thanos-flash" cx="52" cy="24" r="4" fill="#fff6e0" />
    </svg>
  );
}

export function Flair() {
  // larger, intentional dust motes that drift across the empty middle on the snap
  const motes = [
    { l: -2, t: -8, c: '#8a3ffb', s: 6, dx: 150, dy: -14, d: 0 },
    { l: 4, t: 2, c: '#f5e23a', s: 5, dx: 120, dy: -6, d: 0.1 },
    { l: -6, t: 6, c: '#ff3b4e', s: 7, dx: 135, dy: 6, d: 0.22 },
    { l: 2, t: -4, c: '#2fd45a', s: 5, dx: 160, dy: -18, d: 0.3 },
    { l: 8, t: 8, c: '#3f8bff', s: 6, dx: 110, dy: 10, d: 0.14 },
    { l: -4, t: 0, c: '#ff8a1e', s: 6, dx: 145, dy: -2, d: 0.36 },
    { l: 6, t: -6, c: '#8a3ffb', s: 5, dx: 125, dy: -12, d: 0.44 },
    { l: 0, t: 10, c: '#2fd45a', s: 6, dx: 130, dy: 14, d: 0.2 },
  ];
  const reduce = `
    .thanos-gauntlet { animation: none; opacity: 0.85; transform: none; }
    .thanos-stone, .thanos-snap, .thanos-flash { animation: none; }
    .thanos-mote { animation: none; opacity: 0; }
  `;
  return (
    <div className="thanos-flair" aria-hidden="true">
      <div className="thanos-gauntlet"><Gauntlet /></div>
      <div className="thanos-dust">
        {motes.map((m, i) => (
          <span key={i} className="thanos-mote" style={{
            left: m.l + 'px', top: m.t + 'px', width: m.s + 'px', height: m.s + 'px',
            background: m.c, animationDelay: m.d + 's', '--dx': m.dx + 'px', '--dy': m.dy + 'px',
          }} />
        ))}
      </div>
      <style>{`
        ${rootCss(id)}
        .thanos-gauntlet { position: absolute; left: 50%; top: 50%; margin-left: -19px; margin-top: -16px; opacity: 0; animation: thanos-raise 18s ease-in-out infinite; }
        .thanos-gauntlet svg { filter: drop-shadow(0 0 2px var(--accent-primary)); }
        .thanos-stone { animation: thanos-stoneglow 18s ease-in-out infinite; }
        .thanos-snap { transform-origin: 48px 22px; animation: thanos-snap 18s ease-in-out infinite; }
        .thanos-flash { opacity: 0; transform-origin: 52px 24px; animation: thanos-flash 18s ease-in-out infinite; }
        .thanos-dust { position: absolute; left: 50%; top: 50%; }
        .thanos-mote { position: absolute; border-radius: 50%; opacity: 0; will-change: transform, opacity; animation: thanos-drift 18s ease-in infinite; }
        @keyframes thanos-raise {
          0% { opacity: 0; transform: translateY(14px); }
          6% { opacity: 0.85; transform: translateY(0); }
          40% { opacity: 0.85; transform: translateY(0); }
          46% { opacity: 0; transform: translateY(8px); }
          100% { opacity: 0; transform: translateY(8px); }
        }
        @keyframes thanos-stoneglow {
          0%, 8% { filter: brightness(0.6); }
          13% { filter: brightness(2.4) drop-shadow(0 0 3px currentColor); }
          22% { filter: brightness(0.95); }
          100% { filter: brightness(0.95); }
        }
        @keyframes thanos-snap {
          0%, 24% { transform: rotate(0deg); }
          27% { transform: rotate(-22deg); }
          30% { transform: rotate(6deg); }
          34%, 100% { transform: rotate(0deg); }
        }
        @keyframes thanos-flash {
          0%, 27% { opacity: 0; transform: scale(0.3); }
          30% { opacity: 0.9; transform: scale(2.2); }
          36% { opacity: 0; transform: scale(3); }
          100% { opacity: 0; }
        }
        @keyframes thanos-drift {
          0%, 30% { transform: translate(0, 0) scale(1); opacity: 0; }
          34% { opacity: 0.8; }
          50% { opacity: 0; transform: translate(var(--dx), var(--dy)) scale(0.5); }
          100% { opacity: 0; transform: translate(var(--dx), var(--dy)) scale(0.5); }
        }
        ${reducedMotion(reduce)}
      `}</style>
    </div>
  );
}
