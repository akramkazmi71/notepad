// Doctor Doom flair module. Each flair module exports:
//   id        — the theme id it belongs to
//   LogoMark  — a 24x24 header glyph (swaps the Textpad pen when active)
//   Flair     — a pointer-events:none overlay (clipped to the header band)
// Everything is self-contained (inline SVG + a scoped <style> block whose
// classes/keyframes are prefixed with the id), so modules never collide.

import { rootCss, reducedMotion } from './_shared';

export const id = 'drdoom';

export function LogoMark() {
  return (
    <svg className="logo-mark" width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      {/* green hood */}
      <path d="M12 4.5 Q6.5 5 6 11 L6 17 Q12 20 18 17 L18 11 Q17.5 5 12 4.5 Z" fill="#2f8f4e" />
      {/* metal faceplate */}
      <path d="M9 9 Q12 7.5 15 9 L15 15 Q12 17 9 15 Z" fill="#9aa0a8" />
      <path d="M10 10 Q12 8.8 14 10 L14 14.4 Q12 16 10 14.4 Z" fill="#b8bec6" />
      {/* riveted eye slits */}
      <rect x="10" y="10.6" width="1.6" height="2.4" rx="0.6" fill="#141416" />
      <rect x="12.4" y="10.6" width="1.6" height="2.4" rx="0.6" fill="#141416" />
      {/* mouth grille */}
      <path d="M10.4 15 L13.6 15" stroke="#141416" strokeWidth="0.8" />
    </svg>
  );
}

function DoomFigure() {
  return (
    <svg className="drdoom-fig" width="30" height="30" viewBox="0 0 44 44" aria-hidden="true">
      {/* cloak silhouette */}
      <path className="drdoom-cloak" d="M7 43 Q3 26 11 17 L33 17 Q41 26 37 43 Z" fill="#1d5a34" />
      <path d="M12 43 Q9 28 15 20 L29 20 Q35 28 32 43 Z" fill="#2f8f4e" opacity="0.5" />
      {/* hood over the head */}
      <path d="M12 18 Q9 6 22 5 Q35 6 32 18 Q27 21 22 21 Q17 21 12 18 Z" fill="#256b3c" />
      {/* metal faceplate */}
      <path d="M16 12 Q22 9 28 12 L27 20 Q22 23 17 20 Z" fill="#9aa0a8" />
      <path d="M17.6 13 Q22 11 26.4 13 L25.6 19 Q22 21 18.4 19 Z" fill="#b8bec6" />
      {/* riveted eye slits */}
      <rect x="18.8" y="14" width="1.9" height="2.6" rx="0.6" fill="#141416" />
      <rect x="23.3" y="14" width="1.9" height="2.6" rx="0.6" fill="#141416" />
      {/* mouth grille */}
      <path d="M19 20 L19 22 M21 20.4 L21 22.4 M23 20.4 L23 22.4 M25 20 L25 22" stroke="#141416" strokeWidth="0.7" />
    </svg>
  );
}

export function Flair() {
  const reduce = `
    .drdoom-figure { animation: none; opacity: 0.82; transform: none; }
    .drdoom-cloak { animation: none; }
    .drdoom-arc-a, .drdoom-arc-b { animation: none; opacity: 0.4; stroke-dashoffset: 0; }
  `;
  return (
    <div className="drdoom-flair" aria-hidden="true">
      <div className="drdoom-figure"><DoomFigure /></div>
      {/* green energy arcs crackling between two points in the empty middle */}
      <svg className="drdoom-arcs" width="240" height="50" viewBox="0 0 240 50" aria-hidden="true">
        <path className="drdoom-arc drdoom-arc-a" d="M34 30 L66 16 L92 32 L120 20 L150 34 L178 16 L206 28"
              stroke="#7fffa8" strokeWidth="2.4" fill="none" strokeLinecap="round" strokeLinejoin="round" />
        <path className="drdoom-arc drdoom-arc-b" d="M34 22 L66 36 L92 18 L120 30 L150 14 L178 34 L206 22"
              stroke="#3fae6b" strokeWidth="1.6" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      <style>{`
        ${rootCss(id)}
        .drdoom-figure { position: absolute; left: 50%; top: 50%; margin-left: -15px; margin-top: -15px; opacity: 0; animation: drdoom-appear 22s ease-in-out infinite; }
        .drdoom-fig { filter: drop-shadow(0 0 2px var(--accent-primary)); }
        .drdoom-cloak { transform-origin: 22px 20px; animation: drdoom-billow 4s ease-in-out infinite; }
        .drdoom-arcs { position: absolute; left: 50%; top: 50%; margin-left: -120px; margin-top: -25px; }
        .drdoom-arc { filter: drop-shadow(0 0 2px var(--accent-primary)); stroke-dasharray: 160 300; opacity: 0; }
        .drdoom-arc-a { animation: drdoom-arc 22s ease-in-out infinite; }
        .drdoom-arc-b { animation: drdoom-arc 22s ease-in-out infinite; animation-delay: 0.4s; }
        @keyframes drdoom-appear {
          0%, 4% { opacity: 0; transform: translateY(6px); }
          10% { opacity: 0.82; transform: translateY(0); }
          32% { opacity: 0.82; transform: translateY(0); }
          38% { opacity: 0; transform: translateY(6px); }
          100% { opacity: 0; transform: translateY(6px); }
        }
        @keyframes drdoom-billow {
          0%, 100% { transform: skewX(0deg) scaleX(1); }
          50% { transform: skewX(4deg) scaleX(1.04); }
        }
        @keyframes drdoom-arc {
          0%, 12% { stroke-dashoffset: 160; opacity: 0; }
          18% { stroke-dashoffset: 40; opacity: 0.85; }
          22% { opacity: 0.35; }
          26% { opacity: 0.85; }
          32% { stroke-dashoffset: -140; opacity: 0; }
          100% { stroke-dashoffset: -140; opacity: 0; }
        }
        ${reducedMotion(reduce)}
      `}</style>
    </div>
  );
}
