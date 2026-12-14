// Spider-Man flair module. Each flair module exports:
//   id        — the theme id it belongs to
//   LogoMark  — a 24x24 header glyph (swaps the Textpad pen when active)
//   Flair     — a pointer-events:none overlay that animates inside the header band
// Everything is self-contained (inline SVG + a scoped <style> block whose
// classes/keyframes are prefixed with the id), so modules never collide.

import { rootCss, reducedMotion } from './_shared';

export const id = 'spiderman';

export function LogoMark() {
  return (
    <svg className="logo-mark" width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <rect x="3" y="3" width="18" height="18" rx="5" fill="var(--accent-primary)" />
      <g stroke="#fff" strokeWidth="1.1" strokeLinecap="round" fill="none">
        <path d="M12 5 L12 12 M12 12 L5.5 8 M12 12 L18.5 8 M12 12 L6 16 M12 12 L18 16" />
        <path d="M12 7.6 L8.4 9.9 M12 7.6 L15.6 9.9 M12 12 L9 14.5 M12 12 L15 14.5" />
      </g>
      <circle cx="12" cy="12" r="1.6" fill="#fff" />
    </svg>
  );
}

// Small crisp web stuck in an empty top corner.
function WebCorner({ side }) {
  return (
    <svg className={`spiderman-web spiderman-web-${side}`} width="56" height="40" viewBox="0 0 56 40" aria-hidden="true">
      <g fill="none" stroke="#fff" strokeWidth="0.8" strokeLinecap="round">
        <path d="M0 0 L52 0 M0 0 L44 14 M0 0 L30 26 M0 0 L14 34 M0 0 L0 40" />
        <path d="M14 0 A14 14 0 0 1 0 14" />
        <path d="M30 0 A30 30 0 0 1 0 30" />
        <path d="M46 0 A46 46 0 0 1 0 46" />
      </g>
    </svg>
  );
}

// Masked swinger reaching up to the web line. ~32px tall, original stylization.
function Swinger() {
  return (
    <svg className="spiderman-figure" width="26" height="46" viewBox="0 0 26 46" aria-hidden="true">
      {/* web line anchored to the very top of the header band */}
      <line x1="13" y1="0" x2="13" y2="13" stroke="#fff" strokeWidth="1.4" strokeLinecap="round" opacity="0.9" />
      {/* reaching arm up to the line */}
      <path d="M13 24 L13 14" stroke="#163bd6" strokeWidth="3" strokeLinecap="round" fill="none" />
      {/* trailing arm */}
      <path d="M12 22 L5 19" stroke="#163bd6" strokeWidth="3" strokeLinecap="round" fill="none" />
      {/* torso */}
      <path d="M9 20 Q13 18.5 17 20 L16 31 Q13 33 10 31 Z" fill="#e62429" />
      {/* legs, bent in a swing kick */}
      <path d="M11 30 L7 42 L11 44" stroke="#163bd6" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
      <path d="M15 30 L21 40 L18 44" stroke="#163bd6" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
      {/* masked head */}
      <circle cx="13" cy="15.5" r="4.6" fill="#e62429" />
      <path d="M10 15 Q9.2 17.2 11.6 16.6 Q12 15.1 10 15 Z" fill="#fff" />
      <path d="M16 15 Q16.8 17.2 14.4 16.6 Q14 15.1 16 15 Z" fill="#fff" />
    </svg>
  );
}

export function Flair() {
  return (
    <div className="spiderman-flair" aria-hidden="true">
      <WebCorner side="left" />
      <WebCorner side="right" />
      <div className="spiderman-swing">
        <div className="spiderman-pendulum">
          <Swinger />
        </div>
      </div>
      <style>{`
        ${rootCss(id)}
        .spiderman-web { position: absolute; top: 0; opacity: 0.22; }
        .spiderman-web-left { left: 0; }
        .spiderman-web-right { right: 0; transform: scaleX(-1); }
        .spiderman-swing { position: absolute; top: 0; left: 0; will-change: transform; animation: spiderman-across 36s cubic-bezier(.45,0,.55,1) infinite; }
        .spiderman-pendulum { transform-origin: 13px 0; animation: spiderman-sway 3s ease-in-out infinite; }
        .spiderman-figure { filter: drop-shadow(0 0 2px var(--accent-primary)); opacity: 0.85; }
        @keyframes spiderman-across {
          0% { transform: translateX(-14vw); }
          10% { transform: translateX(28vw); }
          22% { transform: translateX(108vw); }
          100% { transform: translateX(108vw); }
        }
        @keyframes spiderman-sway {
          0%, 100% { transform: rotate(16deg); }
          50% { transform: rotate(-16deg); }
        }
        ${reducedMotion(`
          .spiderman-swing { animation: none; transform: translateX(44vw); }
          .spiderman-pendulum { animation: none; transform: rotate(-8deg); }
        `)}
      `}</style>
    </div>
  );
}
