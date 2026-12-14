// Daredevil flair module. Each flair module exports:
//   id        — the theme id it belongs to
//   LogoMark  — a 24x24 header glyph (swaps the Textpad pen when active)
//   Flair     — an inset overlay (behind controls) with themed decoration
// Everything is self-contained (inline SVG + a scoped <style> block whose
// classes/keyframes are prefixed with the id), so modules never collide.

import { rootCss, reducedMotion } from './_shared';

export const id = 'daredevil';

export function LogoMark() {
  return (
    <svg className="logo-mark" width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <g fill="none" stroke="#e8152b" strokeWidth="2.3" strokeLinecap="round">
        <path d="M8.5 6.5 C12 6.5 12 11.5 8.5 11.5 L8.5 17.5" />
        <path d="M15.5 6.5 C12 6.5 12 11.5 15.5 11.5 L15.5 17.5" />
      </g>
    </svg>
  );
}

export function Flair() {
  return (
    <div className="daredevil-flair" aria-hidden="true">
      {/* crisp skyline watermark along the bottom */}
      <svg className="daredevil-city" width="900" height="50" viewBox="0 0 900 50" preserveAspectRatio="none">
        <path fill="#e8152b" d="M0 50 L0 34 L40 34 L40 22 L90 22 L90 38 L150 38 L150 16 L170 16 L170 6 L186 6 L186 16 L210 16 L210 30 L280 30 L280 14 L330 14 L330 36 L400 36 L400 20 L430 20 L430 8 L446 8 L446 20 L470 20 L470 40 L540 40 L540 16 L590 16 L590 34 L660 34 L660 24 L700 24 L700 10 L716 10 L716 24 L760 24 L760 38 L820 38 L820 18 L870 18 L870 32 L900 32 L900 50 Z" />
      </svg>

      {/* radar-sense rings, pulse where he lands */}
      <svg className="daredevil-radar" width="90" height="90" viewBox="0 0 90 90">
        <g fill="none" stroke="#e8152b" strokeWidth="2" strokeLinecap="round">
          <circle className="daredevil-ring daredevil-ring-1" cx="45" cy="45" r="10" />
          <circle className="daredevil-ring daredevil-ring-2" cx="45" cy="45" r="10" />
          <circle className="daredevil-ring daredevil-ring-3" cx="45" cy="45" r="10" />
        </g>
      </svg>

      {/* leaping silhouette */}
      <div className="daredevil-leap">
        <div className="daredevil-hop">
          <svg className="daredevil-fig" width="30" height="40" viewBox="0 0 28 40" fill="none">
            {/* horns */}
            <path d="M14 14 L9 7 L13 2" stroke="#e8152b" strokeWidth="2.3" strokeLinecap="round" fill="none" />
            <path d="M14 14 L19 7 L15 2" stroke="#e8152b" strokeWidth="2.3" strokeLinecap="round" fill="none" />
            {/* head */}
            <circle cx="14" cy="8.5" r="4.4" fill="#8a0f1a" stroke="#e8152b" strokeWidth="1" />
            {/* torso, lunging */}
            <path d="M10 13 Q14 11.5 18 13 L16.6 25 Q14 27 11.4 25 Z" fill="#8a0f1a" stroke="#e8152b" strokeWidth="1" />
            {/* arms thrown back */}
            <path d="M11 15 L3 12" stroke="#8a0f1a" strokeWidth="2.6" strokeLinecap="round" />
            <path d="M17 15 L25 18" stroke="#8a0f1a" strokeWidth="2.6" strokeLinecap="round" />
            {/* legs mid-leap */}
            <path d="M12.4 24 L6 34" stroke="#8a0f1a" strokeWidth="3" strokeLinecap="round" />
            <path d="M15.6 24 L22 31" stroke="#8a0f1a" strokeWidth="3" strokeLinecap="round" />
          </svg>
        </div>
      </div>

      <style>{`
        ${rootCss(id)}

        .daredevil-city { position: absolute; bottom: 0; left: 0; width: 100%; opacity: 0.16; }

        .daredevil-radar { position: absolute; bottom: 4px; left: 62%; margin-left: -45px; }
        .daredevil-ring { transform-origin: 45px 45px; opacity: 0; filter: drop-shadow(0 0 3px #e8152b); animation: daredevil-pulse 18s ease-out infinite; }
        .daredevil-ring-2 { animation-delay: 0.35s; }
        .daredevil-ring-3 { animation-delay: 0.7s; }
        @keyframes daredevil-pulse {
          0%, 14% { transform: scale(0.4); opacity: 0; }
          18% { opacity: 0.6; }
          30% { transform: scale(2); opacity: 0; }
          100% { transform: scale(2); opacity: 0; }
        }

        .daredevil-leap { position: absolute; bottom: 10px; left: 0; width: 30px; height: 40px; opacity: 0; will-change: transform; animation: daredevil-run 24s ease-in-out infinite; }
        @keyframes daredevil-run {
          0% { transform: translateX(30vw); opacity: 0; }
          4% { opacity: 0.85; }
          33% { transform: translateX(62vw); opacity: 0.85; }
          42% { opacity: 0.85; }
          48% { opacity: 0; }
          100% { transform: translateX(62vw); opacity: 0; }
        }

        .daredevil-hop { width: 100%; height: 100%; transform-origin: center bottom; animation: daredevil-arc 24s ease-in-out infinite; }
        @keyframes daredevil-arc {
          0% { transform: translateY(0) rotate(-6deg); }
          16% { transform: translateY(-20px) rotate(4deg); }
          33% { transform: translateY(0) rotate(0deg); }
          100% { transform: translateY(0) rotate(0deg); }
        }

        .daredevil-fig { filter: drop-shadow(0 0 3px var(--accent-primary)) drop-shadow(0 0 2px #e8152b); }

        ${reducedMotion(`
          .daredevil-leap { animation: none; transform: translateX(46vw); opacity: 0.85; }
          .daredevil-hop { animation: none; transform: none; }
          .daredevil-ring { animation: none; opacity: 0; }
        `)}
      `}</style>
    </div>
  );
}
