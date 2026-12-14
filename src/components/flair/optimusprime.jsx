// Optimus Prime flair module. Each flair module exports:
//   id        — the theme id it belongs to
//   LogoMark  — a 24x24 header glyph (swaps the Textpad pen when active)
//   Flair     — a fixed, pointer-events:none overlay with themed decoration
// Everything is self-contained (inline SVG + a scoped <style> block whose
// classes/keyframes are prefixed with the id), so modules never collide.

import { rootCss, reducedMotion } from './_shared';

export const id = 'optimusprime';

export function LogoMark() {
  return (
    <svg className="logo-mark" width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <rect x="3" y="3" width="18" height="18" rx="5" fill="var(--accent-primary)" />
      {/* Autobot face emblem */}
      <path d="M12 5.4 L8 7.6 L8 12 Q8 15.4 12 18 Q16 15.4 16 12 L16 7.6 Z" fill="#c7ccd4" stroke="#8b929c" strokeWidth="0.5" />
      <path d="M12 7.2 L10 8.4 L10.4 11 L9.4 11 L10.2 13.4 Q11 15 12 15.8 Q13 15 13.8 13.4 L14.6 11 L13.6 11 L14 8.4 Z" fill="#1f5fd4" />
      <path d="M11.2 9 L12.8 9 L12.5 11.2 L11.5 11.2 Z" fill="#c7ccd4" />
    </svg>
  );
}

function TruckRobot() {
  return (
    <svg className="optimusprime-rig" width="90" height="48" viewBox="0 0 120 64" aria-hidden="true">
      {/* ===== TRUCK (fades out during transform) ===== */}
      <g className="optimusprime-truck">
        {/* trailer */}
        <rect x="6" y="26" width="46" height="24" rx="2" fill="#c7ccd4" stroke="#8b929c" strokeWidth="1" />
        <line x1="20" y1="26" x2="20" y2="50" stroke="#8b929c" strokeWidth="0.8" />
        <line x1="34" y1="26" x2="34" y2="50" stroke="#8b929c" strokeWidth="0.8" />
        {/* cab */}
        <path d="M58 50 L58 20 Q58 16 64 16 L78 16 L86 30 L98 32 Q104 33 104 42 L104 50 Z" fill="#1f5fd4" stroke="#143f93" strokeWidth="1" />
        {/* red flames */}
        <path d="M60 24 Q66 22 72 26 Q68 27 66 30 Q64 26 60 28 Z" fill="#c81d2e" />
        <path d="M60 34 Q68 32 76 36 Q70 37 67 40 Q65 36 60 38 Z" fill="#c81d2e" />
        {/* windshield */}
        <path d="M66 18 L76 18 L82 29 L66 29 Z" fill="#8fb8d6" stroke="#143f93" strokeWidth="0.8" />
        {/* chrome grille + bumper */}
        <rect x="98" y="38" width="8" height="12" rx="1" fill="#c7ccd4" stroke="#8b929c" strokeWidth="0.6" />
        {/* stacks */}
        <rect x="62" y="8" width="3" height="10" fill="#c7ccd4" />
        <rect x="70" y="8" width="3" height="10" fill="#c7ccd4" />
        {/* wheels */}
        <circle cx="20" cy="52" r="7" fill="#15161a" stroke="#4a4a4a" strokeWidth="1.4" />
        <circle cx="20" cy="52" r="2.4" fill="#c7ccd4" />
        <circle cx="40" cy="52" r="7" fill="#15161a" stroke="#4a4a4a" strokeWidth="1.4" />
        <circle cx="40" cy="52" r="2.4" fill="#c7ccd4" />
        <circle cx="92" cy="52" r="7" fill="#15161a" stroke="#4a4a4a" strokeWidth="1.4" />
        <circle cx="92" cy="52" r="2.4" fill="#c7ccd4" />
      </g>

      {/* ===== ROBOT (emerges during transform) ===== */}
      <g className="optimusprime-robot">
        {/* legs */}
        <g className="optimusprime-legs">
          <rect x="44" y="40" width="12" height="20" rx="2" fill="#1f5fd4" stroke="#143f93" strokeWidth="1" />
          <rect x="64" y="40" width="12" height="20" rx="2" fill="#1f5fd4" stroke="#143f93" strokeWidth="1" />
          <rect x="42" y="58" width="16" height="5" rx="1.5" fill="#c7ccd4" />
          <rect x="62" y="58" width="16" height="5" rx="1.5" fill="#c7ccd4" />
        </g>
        {/* torso (truck grille becomes chest) */}
        <rect x="46" y="22" width="28" height="22" rx="2" fill="#c81d2e" stroke="#8a1420" strokeWidth="1" />
        <rect x="52" y="25" width="16" height="12" rx="1" fill="#8fb8d6" stroke="#143f93" strokeWidth="0.8" />
        {/* window panes on chest */}
        <line x1="60" y1="25" x2="60" y2="37" stroke="#143f93" strokeWidth="0.7" />
        <line x1="52" y1="31" x2="68" y2="31" stroke="#143f93" strokeWidth="0.7" />
        {/* arms */}
        <g className="optimusprime-arm-l">
          <rect x="33" y="24" width="10" height="20" rx="3" fill="#1f5fd4" stroke="#143f93" strokeWidth="1" />
          <rect x="33" y="40" width="10" height="7" rx="2" fill="#c7ccd4" />
        </g>
        <g className="optimusprime-arm-r">
          <rect x="77" y="24" width="10" height="20" rx="3" fill="#1f5fd4" stroke="#143f93" strokeWidth="1" />
          <rect x="77" y="40" width="10" height="7" rx="2" fill="#c7ccd4" />
        </g>
        {/* head */}
        <g className="optimusprime-head">
          <rect x="53" y="8" width="14" height="14" rx="3" fill="#1f5fd4" stroke="#143f93" strokeWidth="1" />
          {/* antennae */}
          <rect x="52" y="6" width="2.5" height="6" rx="1" fill="#c7ccd4" />
          <rect x="65.5" y="6" width="2.5" height="6" rx="1" fill="#c7ccd4" />
          {/* faceplate */}
          <rect x="56" y="15" width="8" height="5" rx="1" fill="#c7ccd4" />
          {/* visor eyes */}
          <rect x="55" y="12" width="4" height="2.4" rx="1" fill="#3fd0ff" />
          <rect x="61" y="12" width="4" height="2.4" rx="1" fill="#3fd0ff" />
        </g>
      </g>
      {/* transform spark */}
      <circle className="optimusprime-spark" cx="60" cy="34" r="4" fill="#ffffff" />
    </svg>
  );
}

export function Flair() {
  return (
    <div className="optimusprime-flair" aria-hidden="true">
      {/* faint Autobot emblem watermark */}
      <svg className="optimusprime-watermark" width="44" height="44" viewBox="0 0 24 24" aria-hidden="true">
        <path d="M12 2 L4 6 L4 13 Q4 19 12 23 Q20 19 20 13 L20 6 Z" fill="none" stroke="#1f5fd4" strokeWidth="1" />
        <path d="M12 5 L8 8 L8.6 12 L7 12 L8.4 16 Q10 19 12 20.4 Q14 19 15.6 16 L17 12 L15.4 12 L16 8 Z" fill="#1f5fd4" />
      </svg>
      <div className="optimusprime-mover">
        <TruckRobot />
      </div>
      <style>{`
        ${rootCss(id)}
        .optimusprime-watermark { position: absolute; top: 3px; right: 9vw; opacity: 0.12; }
        .optimusprime-mover { position: absolute; bottom: 0; left: 0; will-change: transform; animation: optimusprime-cross 20s ease-in-out infinite; }

        /* The rig stays put while it transforms, then drives on. */
        .optimusprime-rig .optimusprime-truck { transform-origin: 60px 40px; animation: optimusprime-truckfade 20s ease-in-out infinite; }
        .optimusprime-rig .optimusprime-robot { opacity: 0; transform-origin: 60px 44px; animation: optimusprime-robotrise 20s ease-in-out infinite; }
        .optimusprime-head { transform-origin: 60px 22px; animation: optimusprime-headpop 20s ease-in-out infinite; }
        .optimusprime-arm-l { transform-origin: 43px 24px; animation: optimusprime-arml 20s ease-in-out infinite; }
        .optimusprime-arm-r { transform-origin: 77px 24px; animation: optimusprime-armr 20s ease-in-out infinite; }
        .optimusprime-legs { transform-origin: 60px 44px; animation: optimusprime-legs 20s ease-in-out infinite; }
        .optimusprime-spark { opacity: 0; transform-origin: 60px 34px; animation: optimusprime-spark 20s ease-in-out infinite; }

        /* Horizontal journey: drive in, pause mid-screen to transform + pose, drive out. */
        @keyframes optimusprime-cross {
          0% { transform: translateX(-26vw); }
          22% { transform: translateX(38vw); }
          70% { transform: translateX(44vw); }
          100% { transform: translateX(120vw); }
        }
        /* Truck visible on arrival, dissolves as robot forms (22%–40%). */
        @keyframes optimusprime-truckfade {
          0%, 22% { opacity: 1; transform: rotate(0deg) scale(1); }
          34% { opacity: 0.35; transform: rotate(-4deg) scale(0.96); }
          40%, 100% { opacity: 0; transform: rotate(0deg) scale(0.9); }
        }
        /* Robot body rises up out of the chassis. */
        @keyframes optimusprime-robotrise {
          0%, 24% { opacity: 0; transform: translateY(16px) scaleY(0.6); }
          40% { opacity: 1; transform: translateY(0) scaleY(1); }
          66% { opacity: 1; transform: translateY(0) scaleY(1); }
          78% { opacity: 1; transform: translateY(0) scaleY(1); }
          92%, 100% { opacity: 0; transform: translateY(14px) scaleY(0.7); }
        }
        /* Head snaps up and nods into pose. */
        @keyframes optimusprime-headpop {
          0%, 28% { transform: translateY(14px) scale(0.3); }
          42% { transform: translateY(-2px) scale(1.1); }
          48%, 70% { transform: translateY(0) scale(1); }
          92%, 100% { transform: translateY(10px) scale(0.4); }
        }
        /* Left arm unfolds, raises into a fist pose. */
        @keyframes optimusprime-arml {
          0%, 30% { transform: rotate(90deg) translateX(10px); opacity: 0; }
          46% { transform: rotate(-18deg); opacity: 1; }
          56%, 70% { transform: rotate(0deg); opacity: 1; }
          92%, 100% { transform: rotate(80deg); opacity: 0; }
        }
        /* Right arm unfolds, raised heroically. */
        @keyframes optimusprime-armr {
          0%, 30% { transform: rotate(-90deg) translateX(-10px); opacity: 0; }
          46% { transform: rotate(24deg); opacity: 1; }
          56%, 70% { transform: rotate(0deg); opacity: 1; }
          92%, 100% { transform: rotate(-80deg); opacity: 0; }
        }
        /* Legs extend downward. */
        @keyframes optimusprime-legs {
          0%, 26% { transform: scaleY(0.2); opacity: 0; }
          44% { transform: scaleY(1.05); opacity: 1; }
          50%, 70% { transform: scaleY(1); opacity: 1; }
          92%, 100% { transform: scaleY(0.3); opacity: 0; }
        }
        /* Flash of light at the transformation moment. */
        @keyframes optimusprime-spark {
          0%, 30% { opacity: 0; transform: scale(0.2); }
          36% { opacity: 0.95; transform: scale(5); }
          44% { opacity: 0; transform: scale(8); }
          100% { opacity: 0; }
        }
        ${reducedMotion(`
          .optimusprime-mover { animation: none; transform: translateX(42vw); }
          .optimusprime-rig .optimusprime-truck { animation: none; opacity: 0; }
          .optimusprime-rig .optimusprime-robot { animation: none; opacity: 1; transform: none; }
          .optimusprime-head, .optimusprime-arm-l, .optimusprime-arm-r, .optimusprime-legs { animation: none; transform: none; opacity: 1; }
          .optimusprime-spark { animation: none; opacity: 0; }
        `)}
      `}</style>
    </div>
  );
}
