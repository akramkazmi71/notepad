import { rootCss, reducedMotion } from './_shared';

export const id = 'greenlantern';

export function LogoMark() {
  return (
    <svg className="logo-mark" width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle cx="12" cy="12" r="9" fill="none" stroke="#2fe36b" strokeWidth="2.2" />
      <circle cx="12" cy="12" r="4.4" fill="none" stroke="#2fe36b" strokeWidth="1.6" />
      <rect x="2.5" y="10.6" width="19" height="2.8" rx="1.4" fill="#2fe36b" />
    </svg>
  );
}

export function Flair() {
  return (
    <div className="greenlantern-flair" aria-hidden="true">
      {/* faint lantern emblem parked dead-center as a crisp watermark */}
      <svg className="greenlantern-mark" width="26" height="26" viewBox="0 0 26 26" fill="none">
        <circle cx="13" cy="13" r="9.5" fill="none" stroke="#2fe36b" strokeWidth="1.6" />
        <rect x="2.5" y="11.6" width="21" height="2.8" rx="1.4" fill="#2fe36b" />
      </svg>

      {/* ring-glow buildup */}
      <svg className="greenlantern-rings" width="60" height="60" viewBox="0 0 60 60" fill="none">
        <circle className="greenlantern-ring greenlantern-ring-1" cx="30" cy="30" r="12" stroke="#2fe36b" strokeWidth="2" fill="none" />
        <circle className="greenlantern-ring greenlantern-ring-2" cx="30" cy="30" r="12" stroke="#2fe36b" strokeWidth="2" fill="none" />
        <circle className="greenlantern-ring greenlantern-ring-3" cx="30" cy="30" r="12" stroke="#2fe36b" strokeWidth="2" fill="none" />
      </svg>

      {/* the construct: a hammer */}
      <svg className="greenlantern-construct" width="32" height="32" viewBox="0 0 40 40" fill="none">
        <rect x="6" y="7" width="28" height="10" rx="2.5" fill="#2fe36b" opacity="0.72" stroke="#eafff1" strokeWidth="1.4" />
        <line x1="13" y1="9.5" x2="13" y2="14.5" stroke="#eafff1" strokeWidth="1.2" opacity="0.8" />
        <rect x="16.5" y="15" width="7" height="22" rx="2.2" fill="#2fe36b" opacity="0.72" stroke="#eafff1" strokeWidth="1.4" />
      </svg>

      <style>{`
        ${rootCss(id)}

        .greenlantern-mark { position: absolute; top: 50%; left: 50%; transform: translate(-50%, -50%); opacity: 0.12; filter: drop-shadow(0 0 2px var(--accent-primary)); }

        .greenlantern-rings { position: absolute; top: 50%; left: 50%; margin: -30px 0 0 -30px; }
        .greenlantern-ring { transform-origin: 30px 30px; opacity: 0; filter: drop-shadow(0 0 3px #2fe36b); animation: greenlantern-expand 36s ease-out infinite; }
        .greenlantern-ring-2 { animation-delay: 0.45s; }
        .greenlantern-ring-3 { animation-delay: 0.9s; }
        @keyframes greenlantern-expand {
          0% { transform: scale(0.35); opacity: 0; }
          4% { opacity: 0.8; }
          16% { transform: scale(1.5); opacity: 0; }
          100% { transform: scale(1.5); opacity: 0; }
        }

        .greenlantern-construct { position: absolute; top: 50%; left: 50%; margin: -16px 0 0 -16px; opacity: 0; transform-origin: center; filter: drop-shadow(0 0 4px var(--accent-primary)) drop-shadow(0 0 2px #2fe36b); animation: greenlantern-form 36s ease-in-out infinite; }
        @keyframes greenlantern-form {
          0% { opacity: 0; transform: scale(0.2) rotate(-8deg); }
          11% { opacity: 0.95; transform: scale(1.08) rotate(0deg); }
          15% { transform: scale(1); }
          24% { opacity: 0.95; transform: scale(1); }
          30% { opacity: 0; transform: scale(1.18); }
          100% { opacity: 0; transform: scale(1.18); }
        }

        ${reducedMotion(`
          .greenlantern-ring { animation: none; opacity: 0; }
          .greenlantern-construct { animation: none; opacity: 0.8; transform: translateY(0) scale(1); }
        `)}
      `}</style>
    </div>
  );
}
