// Venom flair module. Built like Spider-Man (a figure swinging across the
// header on a web line), skinned as a hulking black symbiote: big white slanted
// eyes, a jagged-teeth grin, a lashing red tongue and a white chest-spider.
//   id        — the theme id it belongs to
//   LogoMark  — a 24x24 header glyph (swaps the Textpad pen when active)
//   Flair     — a pointer-events:none overlay that animates inside the header band

import { rootCss, reducedMotion } from './_shared';

export const id = 'venom';

export function LogoMark() {
  return (
    <svg className="logo-mark" width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <rect x="3" y="3" width="18" height="18" rx="5" fill="#0a0a0e" />
      <path d="M6.5 9 Q11 6.5 12 9.5 Q9 11 7 10.4 Q6 9.8 6.5 9 Z" fill="#f4f5fb" />
      <path d="M17.5 9 Q13 6.5 12 9.5 Q15 11 17 10.4 Q18 9.8 17.5 9 Z" fill="#f4f5fb" />
      <path d="M7 14 L9 17 L11 14 L13 17 L15 14 L17 17 L17 13 L7 13 Z" fill="#fff" />
      <path d="M11.4 16 Q11 20 13 21.5 Q14 19 12.8 16 Z" fill="#ff2d55" />
    </svg>
  );
}

// Small crisp web stuck in an empty top corner (symbiote came from Spider-Man).
function WebCorner({ side }) {
  return (
    <svg className={`venom-web venom-web-${side}`} width="56" height="40" viewBox="0 0 56 40" aria-hidden="true">
      <g fill="none" stroke="#fff" strokeWidth="0.8" strokeLinecap="round">
        <path d="M0 0 L52 0 M0 0 L44 14 M0 0 L30 26 M0 0 L14 34 M0 0 L0 40" />
        <path d="M14 0 A14 14 0 0 1 0 14" />
        <path d="M30 0 A30 30 0 0 1 0 30" />
        <path d="M46 0 A46 46 0 0 1 0 46" />
      </g>
    </svg>
  );
}

// Hulking symbiote swinging from the web line: bulky black body, white chest
// spider, big white eyes, teeth and a lashing red tongue.
function Swinger() {
  return (
    <svg className="venom-figure" width="30" height="48" viewBox="0 0 30 48" aria-hidden="true">
      {/* web line anchored to the very top of the header band */}
      <line x1="15" y1="0" x2="15" y2="12" stroke="#fff" strokeWidth="1.5" strokeLinecap="round" opacity="0.9" />
      {/* reaching arm up to the line + trailing arm (thick, muscular) */}
      <path d="M15 26 L15 13" stroke="#0a0a0e" strokeWidth="4.2" strokeLinecap="round" fill="none" />
      <path d="M13 25 L5 21" stroke="#0a0a0e" strokeWidth="4.2" strokeLinecap="round" fill="none" />
      {/* bulky torso */}
      <path d="M8 23 Q15 20 22 23 L20 35 Q15 38 10 35 Z" fill="#0a0a0e" />
      {/* legs, bent in a swing kick (thick) */}
      <path d="M11 34 L6 45 L10 47" stroke="#0a0a0e" strokeWidth="4.4" strokeLinecap="round" strokeLinejoin="round" fill="none" />
      <path d="M19 34 L24 44 L20 47" stroke="#0a0a0e" strokeWidth="4.4" strokeLinecap="round" strokeLinejoin="round" fill="none" />
      {/* white chest spider */}
      <g stroke="#e8e8ee" strokeWidth="0.7" strokeLinecap="round">
        <path d="M15 24 L15 32 M12 26 L18 26 M11.5 24.5 L18.5 24.5 M11.5 28 L18.5 28 M12 30 L18 30" />
      </g>
      <ellipse cx="15" cy="28" rx="1" ry="2.6" fill="#e8e8ee" />
      {/* head */}
      <path d="M9 16 Q9 9.5 15 9.5 Q21 9.5 21 16 Q21 20.5 15 22 Q9 20.5 9 16 Z" fill="#0a0a0e" />
      {/* big slanted white eyes, converging (angry) */}
      <path d="M10.5 15 Q14 11 15.4 13.8 Q14 17 11 16.6 Q10 15.8 10.5 15 Z" fill="#f4f5fb" />
      <path d="M19.5 15 Q16 11 14.6 13.8 Q16 17 19 16.6 Q20 15.8 19.5 15 Z" fill="#f4f5fb" />
      {/* jagged teeth grin */}
      <path d="M11 18.5 L12.5 21 L14 18.5 L15.5 21 L17 18.5 L18.5 21 L19 18.5 Z" fill="#fff" />
      {/* lashing red tongue */}
      <path className="venom-tongue" d="M14.4 20.5 Q13.8 27 15.6 30.5 Q16.8 32 17.4 29.8 Q16 27.5 16 24 Z" fill="#ff2d55" />
    </svg>
  );
}

export function Flair() {
  return (
    <div className="venom-flair" aria-hidden="true">
      <WebCorner side="left" />
      <WebCorner side="right" />
      <div className="venom-swing">
        <div className="venom-pendulum">
          <Swinger />
        </div>
      </div>
      <style>{`
        ${rootCss(id)}
        .venom-web { position: absolute; top: 0; opacity: 0.2; }
        .venom-web-left { left: 0; }
        .venom-web-right { right: 0; transform: scaleX(-1); }
        .venom-swing { position: absolute; top: 0; left: 0; will-change: transform; animation: venom-across 32s cubic-bezier(.45,0,.55,1) infinite; }
        .venom-pendulum { transform-origin: 15px 0; animation: venom-sway 3s ease-in-out infinite; }
        .venom-figure { filter: drop-shadow(0 0 2px var(--accent-primary)); opacity: 0.92; }
        .venom-tongue { transform-box: fill-box; transform-origin: 15px 21px; animation: venom-flick 1.6s ease-in-out infinite; }
        @keyframes venom-across {
          0% { transform: translateX(-14vw); }
          10% { transform: translateX(28vw); }
          22% { transform: translateX(108vw); }
          100% { transform: translateX(108vw); }
        }
        @keyframes venom-sway {
          0%, 100% { transform: rotate(15deg); }
          50% { transform: rotate(-15deg); }
        }
        @keyframes venom-flick {
          0%, 100% { transform: rotate(-5deg); }
          50% { transform: rotate(7deg); }
        }
        ${reducedMotion(`
          .venom-swing { animation: none; transform: translateX(44vw); }
          .venom-pendulum { animation: none; transform: rotate(-8deg); }
          .venom-tongue { animation: none; }
        `)}
      `}</style>
    </div>
  );
}
