// Superman flair module. Each flair module exports:
//   id        — the theme id it belongs to
//   LogoMark  — a 24x24 header glyph (swaps the Textpad pen when active)
//   Flair     — a pointer-events:none overlay that animates inside the header band
// Everything is self-contained (inline SVG + a scoped <style> block whose
// classes/keyframes are prefixed with the id), so modules never collide.

import { rootCss, reducedMotion } from './_shared';

export const id = 'superman';

// Original diamond crest (generic emblem, not a trademarked logo).
function Crest({ className }) {
  return (
    <svg className={className} width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M12 2.4 L21 7 L17.8 19 Q12 22.6 6.2 19 L3 7 Z" fill="#1d4ed8" />
      <path d="M12 4.4 L19 8 L16.4 17.6 Q12 20.4 7.6 17.6 L5 8 Z" fill="#e11d2a" />
      <path d="M8.5 9.5 L15.5 9.5 L10.5 13 L15.5 13 L9 17.5 L11 13.5 L8 13.5 Z" fill="#ffd21f" />
    </svg>
  );
}

export function LogoMark() {
  return <Crest className="logo-mark" />;
}

// Caped flyer in a horizontal dive. ~30px tall, original stylization.
function Flyer() {
  return (
    <svg className="superman-figure" width="68" height="34" viewBox="0 0 68 34" aria-hidden="true">
      {/* cape streaming behind */}
      <path className="superman-cape" d="M30 10 Q10 6 2 18 Q16 15 24 18 Q12 22 6 30 Q22 23 34 22 Z" fill="#e11d2a" />
      {/* lead arm punching forward */}
      <path d="M40 15 L62 10 Q66 9 66 12 L44 19 Z" fill="#1d4ed8" />
      <circle cx="64" cy="11" r="2.4" fill="#f0c39a" />
      {/* torso */}
      <path d="M28 12 Q40 9 50 14 L48 23 Q38 26 30 22 Z" fill="#1d4ed8" />
      {/* crest patch */}
      <path d="M34 14 L40 13 L37 19 Z" fill="#ffd21f" />
      {/* trailing legs */}
      <path d="M30 20 L16 26 Q12 28 15 30 L32 24 Z" fill="#1d4ed8" />
      <path d="M31 22 L18 30 Q15 32 18 33 L33 26 Z" fill="#1d4ed8" />
      <path d="M15 28 L11 30 Q9 31 12 32 L17 30 Z" fill="#e11d2a" />
      {/* head */}
      <circle cx="52" cy="12" r="5" fill="#f0c39a" />
      <path d="M47 10 Q52 5 57 10 Q55 7 52 7 Q49 7 47 10 Z" fill="#14121a" />
      <path d="M49 10 L51 12" stroke="#14121a" strokeWidth="0.8" />
    </svg>
  );
}

export function Flair() {
  return (
    <div className="superman-flair" aria-hidden="true">
      <Crest className="superman-decal" />
      <div className="superman-fly">
        <span className="superman-streak" />
        <Flyer />
      </div>
      <style>{`
        ${rootCss(id)}
        .superman-decal { position: absolute; top: 50%; left: 50%; width: 30px; height: 30px; transform: translate(-50%, -50%) rotate(-8deg); opacity: 0.12; }
        .superman-fly { position: absolute; top: 9px; left: 0; display: flex; align-items: center; will-change: transform; animation: superman-across 36s cubic-bezier(.3,0,.5,1) infinite; }
        .superman-figure { filter: drop-shadow(0 0 2px var(--accent-primary)); animation: superman-bob 2.2s ease-in-out infinite; }
        .superman-streak { width: 64px; height: 3px; margin-right: -10px; border-radius: 3px; background: linear-gradient(to left, rgba(255,210,31,0.85), rgba(255,210,31,0)); animation: superman-dash 0.5s linear infinite; }
        .superman-cape { transform-box: fill-box; transform-origin: 32px 16px; animation: superman-flutter 0.6s ease-in-out infinite; }
        @keyframes superman-across {
          0% { transform: translateX(-24vw); }
          24% { transform: translateX(120vw); }
          100% { transform: translateX(120vw); }
        }
        @keyframes superman-bob { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-4px); } }
        @keyframes superman-flutter { 0%, 100% { transform: scaleY(1) skewX(0deg); } 50% { transform: scaleY(1.12) skewX(-7deg); } }
        @keyframes superman-dash { 0%, 100% { opacity: 0.4; } 50% { opacity: 1; } }
        ${reducedMotion(`
          .superman-fly { animation: none; transform: translateX(34vw); }
          .superman-figure, .superman-cape, .superman-streak { animation: none; }
        `)}
      `}</style>
    </div>
  );
}
