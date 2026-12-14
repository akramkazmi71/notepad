// Avengers flair module. Each flair module exports:
//   id        — the theme id it belongs to
//   LogoMark  — a 24x24 header glyph (swaps the Textpad pen when active)
//   Flair     — an absolute, pointer-events:none overlay with themed decoration
// The shared .flair-lane wrapper clips this to the header band and paints it
// behind the controls, so the module only fills the lane (via rootCss) and keeps
// every moving part inside the ~50px band on a pass/rest rhythm.

import { rootCss, reducedMotion } from './_shared';

export const id = 'avengers';

function AvengersA({ size }) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" aria-hidden="true">
      <circle cx="24" cy="24" r="22" fill="none" stroke="#e23636" strokeWidth="3" />
      {/* the "A" with the signature arrow stripe breaking the circle */}
      <path d="M24 9 L34 39 L28.5 39 L26.5 32 L21.5 32" stroke="#e23636" strokeWidth="3.4" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M24 9 L14 39 L19.5 39 L21.5 32" stroke="#e23636" strokeWidth="3.4" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      {/* arrow swoosh crossbar punching through the ring */}
      <path d="M18 25 L44 25 M38 20 L45 25 L38 30" stroke="#e23636" strokeWidth="3" fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function LogoMark() {
  return (
    <svg className="logo-mark" width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <rect x="3" y="3" width="18" height="18" rx="5" fill="var(--accent-primary)" />
      <circle cx="12" cy="12" r="8.5" fill="none" stroke="#e23636" strokeWidth="1.5" />
      <path d="M12 5.5 L16 18 L13.6 18 L12.8 15 L11.2 15" stroke="#fff" strokeWidth="1.5" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M12 5.5 L8 18 L10.4 18 L11.2 15" stroke="#fff" strokeWidth="1.5" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M9 11.5 L20 11.5 M16.5 9 L21 11.5 L16.5 14" stroke="#fff" strokeWidth="1.4" fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function IronMask({ size }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="12" cy="12" r="11" fill="#16181d" />
      <path d="M12 5 L17 7 L16.5 13 Q12 18 12 18 Q12 18 7.5 13 L7 7 Z" fill="#f5b324" />
      <path d="M9.4 10 L11.3 10.7 L10.6 12 Z" fill="#7fd7ff" />
      <path d="M14.6 10 L12.7 10.7 L13.4 12 Z" fill="#7fd7ff" />
    </svg>
  );
}

function CapShield({ size }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="12" cy="12" r="11" fill="#c8102e" />
      <circle cx="12" cy="12" r="8" fill="#fff" />
      <circle cx="12" cy="12" r="5" fill="#c8102e" />
      <circle cx="12" cy="12" r="2.8" fill="#1b2a63" />
      <polygon points="12,9.6 12.7,11.6 14.8,11.6 13.1,12.9 13.7,15 12,13.7 10.3,15 10.9,12.9 9.2,11.6 11.3,11.6" fill="#fff" />
    </svg>
  );
}

function ThorHammer({ size }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="12" cy="12" r="11" fill="#16181d" />
      <rect x="5" y="7" width="14" height="8" rx="1.6" fill="#c7ccd4" />
      <rect x="5" y="7" width="14" height="2.6" rx="1.2" fill="#eef1f5" />
      <rect x="10.6" y="14" width="2.8" height="6" rx="1" fill="#6b4a2b" />
    </svg>
  );
}

function HulkFist({ size }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="12" cy="12" r="11" fill="#16181d" />
      <path d="M7 11 Q7 8 12 8 Q17 8 17 11 L17 15 Q17 17 12 17 Q7 17 7 15 Z" fill="#4caf50" />
      <path d="M8.2 10.5 L15.8 10.5 M8.2 12.4 L15.8 12.4 M8.2 14.3 L15.8 14.3" stroke="#2e7d32" strokeWidth="0.9" />
    </svg>
  );
}

function HawkeyeArrow({ size }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="12" cy="12" r="11" fill="#16181d" />
      <path d="M5 12 L17 12 M14 9 L18.5 12 L14 15" stroke="#9b59b6" strokeWidth="1.8" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M5 12 L7.5 10 M5 12 L7.5 14" stroke="#9b59b6" strokeWidth="1.6" fill="none" strokeLinecap="round" />
    </svg>
  );
}

export function Flair() {
  return (
    <div className="avengers-flair" aria-hidden="true">
      <div className="avengers-emblem-mark"><AvengersA size={30} /></div>
      <div className="avengers-march">
        <div className="avengers-member avengers-m1"><IronMask size={32} /></div>
        <div className="avengers-member avengers-m2"><CapShield size={32} /></div>
        <div className="avengers-lead"><AvengersA size={34} /></div>
        <div className="avengers-member avengers-m3"><ThorHammer size={32} /></div>
        <div className="avengers-member avengers-m4"><HulkFist size={32} /></div>
        <div className="avengers-member avengers-m5"><HawkeyeArrow size={32} /></div>
      </div>
      <style>{`${rootCss(id)}
        .avengers-emblem-mark { position: absolute; top: 10px; left: 50%; margin-left: -15px; opacity: 0.1; }
        /* Tokens vertically centered (32px token in ~50px band) and crossing the
           middle, then parked off-screen for the rest. */
        .avengers-march { position: absolute; top: 9px; left: 0; display: flex; align-items: center; gap: 15px; opacity: 0; will-change: transform; filter: drop-shadow(0 0 2px var(--accent-primary)); animation: avengers-across 20s linear infinite; }
        .avengers-member { animation: avengers-bob 2.4s ease-in-out infinite; }
        .avengers-lead { animation: avengers-lead-bob 2.4s ease-in-out infinite; }
        .avengers-m1 { animation-delay: 0s; }
        .avengers-m2 { animation-delay: 0.3s; }
        .avengers-m3 { animation-delay: 0.6s; }
        .avengers-m4 { animation-delay: 0.9s; }
        .avengers-m5 { animation-delay: 1.2s; }
        @keyframes avengers-across {
          0% { transform: translateX(-55vw); opacity: 0; }
          4% { opacity: 0.82; }
          40% { transform: translateX(105vw); opacity: 0.82; }
          44% { transform: translateX(110vw); opacity: 0; }
          100% { transform: translateX(110vw); opacity: 0; }
        }
        /* Bob rises only (never below the header line). */
        @keyframes avengers-bob { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-4px); } }
        @keyframes avengers-lead-bob { 0%, 100% { transform: translateY(0) rotate(0deg); } 50% { transform: translateY(-3px) rotate(8deg); } }
        ${reducedMotion(`
          .avengers-march { animation: none; opacity: 0.82; transform: translateX(14vw); }
          .avengers-member, .avengers-lead { animation: none; }
        `)}
      `}</style>
    </div>
  );
}
