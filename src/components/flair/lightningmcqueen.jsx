// Lightning McQueen flair module. Each flair module exports:
//   id        — the theme id it belongs to
//   LogoMark  — a 24x24 header glyph (swaps the Textpad pen when active)
//   Flair     — a fixed, pointer-events:none overlay with themed decoration
// Everything is self-contained (inline SVG + a scoped <style> block whose
// classes/keyframes are prefixed with the id), so modules never collide.

import { rootCss, reducedMotion } from './_shared';

export const id = 'lightningmcqueen';

export function LogoMark() {
  return (
    <svg className="logo-mark" width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <rect x="3" y="3" width="18" height="18" rx="5" fill="var(--accent-primary)" />
      <path d="M13.2 5.5 L7.8 12.2 L11 12.2 L9.4 18.5 L16.2 10.6 L12.6 10.6 Z" fill="#ffd21f" stroke="#b58500" strokeWidth="0.5" strokeLinejoin="round" />
      <text x="12" y="16.4" textAnchor="middle" fontFamily="Arial, sans-serif" fontWeight="900" fontSize="6" fill="#fff" opacity="0.92">95</text>
    </svg>
  );
}

function RaceCar() {
  return (
    <svg width="85" height="33" viewBox="0 0 118 46" aria-hidden="true">
      {/* speed lines */}
      <g stroke="#ffd21f" strokeWidth="2" strokeLinecap="round" opacity="0.8">
        <line x1="0" y1="18" x2="20" y2="18" />
        <line x1="2" y1="27" x2="26" y2="27" />
        <line x1="0" y1="36" x2="18" y2="36" />
      </g>
      {/* body */}
      <path d="M22 34 Q24 20 40 18 L58 16 Q74 15 86 18 Q104 20 112 30 L112 36 Q110 40 104 40 L30 40 Q22 40 22 34 Z" fill="#d4021d" stroke="#8a0012" strokeWidth="1" />
      {/* windshield + eyes (Cars style eyes on windshield) */}
      <path d="M50 18 Q60 10 74 15 L78 22 Q64 20 50 24 Z" fill="#3aa6d6" stroke="#1d6c92" strokeWidth="0.8" />
      <circle cx="58" cy="18.5" r="3.4" fill="#fff" />
      <circle cx="68" cy="18" r="3.4" fill="#fff" />
      <circle cx="59.2" cy="18.8" r="1.6" fill="#1b2a44" />
      <circle cx="69.2" cy="18.3" r="1.6" fill="#1b2a44" />
      {/* lightning bolt sticker */}
      <path d="M88 24 L80 32 L85 32 L82 39 L92 29 L87 29 Z" fill="#ffd21f" stroke="#b58500" strokeWidth="0.6" strokeLinejoin="round" />
      {/* number 95 */}
      <text x="43" y="33" fontFamily="Arial, sans-serif" fontWeight="900" fontSize="9" fill="#fff">95</text>
      {/* wheels */}
      <circle cx="40" cy="40" r="6.5" fill="#15161a" stroke="#3a3a3a" strokeWidth="1.4" />
      <circle cx="40" cy="40" r="2.3" fill="#ffd21f" />
      <circle cx="96" cy="40" r="6.5" fill="#15161a" stroke="#3a3a3a" strokeWidth="1.4" />
      <circle cx="96" cy="40" r="2.3" fill="#ffd21f" />
    </svg>
  );
}

function Mater() {
  return (
    <svg width="69" height="33" viewBox="0 0 96 46" aria-hidden="true">
      {/* tow truck body */}
      <path d="M8 36 L8 26 Q8 22 14 22 L34 22 L38 12 L56 12 L58 22 L80 24 Q86 25 86 32 L86 36 Q86 40 80 40 L14 40 Q8 40 8 36 Z" fill="#7a5a32" stroke="#4e3a20" strokeWidth="1" />
      {/* tow hook boom */}
      <path d="M58 24 L82 16" stroke="#4e3a20" strokeWidth="2.4" strokeLinecap="round" />
      <path d="M82 16 L82 22" stroke="#4e3a20" strokeWidth="1.8" strokeLinecap="round" />
      {/* windshield */}
      <path d="M40 14 L54 14 L55 22 L39 22 Z" fill="#8fb8c9" stroke="#4e3a20" strokeWidth="0.8" />
      {/* eyes */}
      <circle cx="44" cy="18" r="2.8" fill="#fff" />
      <circle cx="51" cy="18" r="2.8" fill="#fff" />
      <circle cx="44.5" cy="18.4" r="1.2" fill="#1b2a44" />
      <circle cx="51.5" cy="18.4" r="1.2" fill="#1b2a44" />
      {/* buck teeth */}
      <rect x="43" y="24" width="4" height="4" rx="0.8" fill="#f4f1e6" stroke="#b9b094" strokeWidth="0.5" />
      <rect x="47.5" y="24" width="4" height="4" rx="0.8" fill="#f4f1e6" stroke="#b9b094" strokeWidth="0.5" />
      {/* rust spots */}
      <circle cx="22" cy="30" r="2.5" fill="#5a3f22" opacity="0.6" />
      <circle cx="70" cy="30" r="2" fill="#5a3f22" opacity="0.6" />
      {/* wheels */}
      <circle cx="24" cy="40" r="6" fill="#15161a" stroke="#4a4a4a" strokeWidth="1.2" />
      <circle cx="24" cy="40" r="2" fill="#8a7050" />
      <circle cx="72" cy="40" r="6" fill="#15161a" stroke="#4a4a4a" strokeWidth="1.2" />
      <circle cx="72" cy="40" r="2" fill="#8a7050" />
    </svg>
  );
}

function Sally() {
  return (
    <svg width="71" height="30" viewBox="0 0 98 42" aria-hidden="true">
      {/* porsche body */}
      <path d="M8 32 Q10 24 26 22 L44 16 Q58 13 72 17 Q86 20 90 28 L90 32 Q88 36 82 36 L16 36 Q8 36 8 32 Z" fill="#8fd3e8" stroke="#4f9cb5" strokeWidth="1" />
      {/* windshield */}
      <path d="M40 18 Q52 13 66 18 L68 23 Q54 21 42 24 Z" fill="#cfeef7" stroke="#4f9cb5" strokeWidth="0.8" />
      {/* eyes */}
      <circle cx="50" cy="19" r="3" fill="#fff" />
      <circle cx="59" cy="18.6" r="3" fill="#fff" />
      <circle cx="51" cy="19.3" r="1.3" fill="#1b2a44" />
      <circle cx="60" cy="18.9" r="1.3" fill="#1b2a44" />
      {/* tattoo pinstripe */}
      <path d="M74 24 Q78 22 82 25" stroke="#4f9cb5" strokeWidth="1" fill="none" strokeLinecap="round" />
      {/* wheels */}
      <circle cx="28" cy="36" r="5.6" fill="#15161a" stroke="#3a3a3a" strokeWidth="1.2" />
      <circle cx="28" cy="36" r="2" fill="#cfeef7" />
      <circle cx="76" cy="36" r="5.6" fill="#15161a" stroke="#3a3a3a" strokeWidth="1.2" />
      <circle cx="76" cy="36" r="2" fill="#cfeef7" />
    </svg>
  );
}

function CheckeredFlag() {
  const cells = [];
  const cols = 6;
  const rows = 3;
  const s = 7;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if ((r + c) % 2 === 0) {
        cells.push(<rect key={`${r}-${c}`} x={c * s} y={r * s} width={s} height={s} fill="#1a1a1a" />);
      }
    }
  }
  return (
    <svg className="lightningmcqueen-flag" width="84" height="42" viewBox={`0 0 ${cols * s} ${rows * s}`} aria-hidden="true">
      <rect x="0" y="0" width={cols * s} height={rows * s} fill="#f4f4f4" />
      {cells}
    </svg>
  );
}

export function Flair() {
  return (
    <div className="lightningmcqueen-flair" aria-hidden="true">
      <CheckeredFlag />
      <div className="lightningmcqueen-mcqueen">
        <span className="lightningmcqueen-kachow">Ka-chow!</span>
        <RaceCar />
      </div>
      <div className="lightningmcqueen-mater"><Mater /></div>
      <div className="lightningmcqueen-sally"><Sally /></div>
      <style>{`
        ${rootCss(id)}
        .lightningmcqueen-flag { position: absolute; top: 4px; right: 0; opacity: 0.2; }
        .lightningmcqueen-mcqueen { position: absolute; bottom: 0; left: 0; will-change: transform; display: flex; align-items: flex-end; animation: lightningmcqueen-race 7s linear infinite; }
        .lightningmcqueen-kachow { align-self: flex-start; margin: 0 6px 0 0; color: #ffd21f; font-family: 'Arial Black', Arial, sans-serif; font-weight: 900; font-size: 11px; font-style: italic; text-shadow: 1px 1px 0 #d4021d; white-space: nowrap; animation: lightningmcqueen-pop 7s ease-in-out infinite; }
        .lightningmcqueen-mater { position: absolute; bottom: 0; left: 0; will-change: transform; animation: lightningmcqueen-race 7s linear infinite; animation-delay: 1.6s; }
        .lightningmcqueen-sally { position: absolute; bottom: 0; left: 0; will-change: transform; animation: lightningmcqueen-race 7s linear infinite; animation-delay: 3.2s; }
        @keyframes lightningmcqueen-race {
          0% { transform: translateX(-30vw); }
          100% { transform: translateX(118vw); }
        }
        @keyframes lightningmcqueen-pop {
          0%, 8% { opacity: 0; transform: scale(0.6); }
          14% { opacity: 1; transform: scale(1.15); }
          22%, 40% { opacity: 1; transform: scale(1); }
          48% { opacity: 0; transform: scale(0.9); }
          100% { opacity: 0; }
        }
        ${reducedMotion(`
          .lightningmcqueen-mcqueen { animation: none; transform: translateX(10vw); }
          .lightningmcqueen-mater { animation: none; transform: translateX(44vw); }
          .lightningmcqueen-sally { animation: none; transform: translateX(72vw); }
          .lightningmcqueen-kachow { animation: none; opacity: 1; }
        `)}
      `}</style>
    </div>
  );
}
