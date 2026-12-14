import { rootCss, reducedMotion } from './_shared';

export const id = 'cyborg';

export function LogoMark() {
  return (
    <svg className="logo-mark" width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      {/* half-human / half-robot face */}
      <circle cx="12" cy="12" r="9.5" fill="none" stroke="#c7ccd4" strokeWidth="1.4" />
      <path d="M12 2.5 A9.5 9.5 0 0 1 12 21.5 Z" fill="#9aa0a9" />
      <path d="M12 2.5 A9.5 9.5 0 0 0 12 21.5 Z" fill="#20242b" />
      <circle cx="15.5" cy="10.5" r="1.7" fill="#e8413a" />
      <line x1="12" y1="6" x2="17.5" y2="6" stroke="#4fc3f7" strokeWidth="1.1" />
      <line x1="12" y1="16" x2="17" y2="16" stroke="#4fc3f7" strokeWidth="1.1" />
    </svg>
  );
}

export function Flair() {
  return (
    <div className="cyborg-flair" aria-hidden="true">
      {/* crisp circuit watermark, parked */}
      <svg className="cyborg-circuit" width="100%" height="100%" viewBox="0 0 1000 50" preserveAspectRatio="none" fill="none">
        <path d="M0 10 L150 10 L170 24 L360 24 L380 10 L520 10" stroke="#4fc3f7" strokeWidth="1.2" fill="none" />
        <path d="M1000 42 L840 42 L820 28 L600 28 L580 42 L470 42" stroke="#4fc3f7" strokeWidth="1.2" fill="none" />
        <path d="M0 40 L210 40 L232 26 L380 26" stroke="#c7ccd4" strokeWidth="1" fill="none" />
        <circle cx="360" cy="24" r="2.4" fill="#4fc3f7" />
        <circle cx="600" cy="28" r="2.4" fill="#4fc3f7" />
      </svg>

      {/* cyborg bust + arm cannon, parked center, fires once per cycle */}
      <div className="cyborg-rig">
        <svg className="cyborg-fig" width="38" height="32" viewBox="0 0 48 40" fill="none">
          {/* head: half human / half robot */}
          <circle cx="15" cy="13" r="9" fill="none" stroke="#c7ccd4" strokeWidth="1.3" />
          <path d="M15 4 A9 9 0 0 1 15 22 Z" fill="#9aa0a9" />
          <path d="M15 4 A9 9 0 0 0 15 22 Z" fill="#20242b" />
          <circle className="cyborg-eye" cx="18.5" cy="11" r="1.8" fill="#e8413a" />
          <line x1="15" y1="8" x2="21" y2="8" stroke="#4fc3f7" strokeWidth="1" />
          {/* shoulder + arm cannon */}
          <rect x="6" y="24" width="18" height="12" rx="4" fill="#9aa0a9" stroke="#8c929c" strokeWidth="1" />
          <rect x="24" y="24" width="16" height="11" rx="3" fill="#c7ccd4" stroke="#8c929c" strokeWidth="1" />
          <circle className="cyborg-muzzle" cx="40" cy="29.5" r="5" fill="#4fc3f7" />
          <circle cx="40" cy="29.5" r="2.2" fill="#eafaff" />
        </svg>
        <div className="cyborg-blast" />
        <div className="cyborg-blast cyborg-blast-core" />
      </div>

      <style>{`
        ${rootCss(id)}

        .cyborg-circuit { position: absolute; top: 0; left: 0; opacity: 0.16; }

        .cyborg-rig { position: absolute; top: 50%; left: 50%; width: 38px; height: 32px; margin: -16px 0 0 -70px; }

        .cyborg-fig { position: absolute; top: 0; left: 0; opacity: 0; filter: drop-shadow(0 0 3px var(--accent-primary)); animation: cyborg-show 36s ease-in-out infinite; }
        @keyframes cyborg-show {
          0% { opacity: 0; transform: translateX(-6px); }
          8% { opacity: 0.85; transform: translateX(0); }
          30% { opacity: 0.85; }
          36% { opacity: 0; }
          100% { opacity: 0; }
        }

        .cyborg-eye, .cyborg-muzzle { filter: drop-shadow(0 0 4px #4fc3f7); animation: cyborg-charge 36s ease-in-out infinite; transform-origin: center; }
        @keyframes cyborg-charge {
          0%, 12% { opacity: 0.5; }
          20% { opacity: 1; }
          24% { opacity: 0.5; }
          100% { opacity: 0.5; }
        }

        .cyborg-blast { position: absolute; top: 12px; left: 38px; width: 118px; height: 9px; border-radius: 9px; background: linear-gradient(90deg, rgba(79,195,247,0.85) 0%, rgba(79,195,247,0) 100%); filter: drop-shadow(0 0 3px #4fc3f7); transform-origin: left center; transform: scaleX(0); opacity: 0; animation: cyborg-fire 36s ease-out infinite; }
        .cyborg-blast-core { top: 14px; height: 5px; background: linear-gradient(90deg, #eafaff 0%, rgba(234,250,255,0) 100%); }
        @keyframes cyborg-fire {
          0%, 22% { transform: scaleX(0); opacity: 0; }
          25% { transform: scaleX(0.3); opacity: 1; }
          33% { transform: scaleX(1.25); opacity: 0.8; }
          38% { transform: scaleX(1.4); opacity: 0; }
          100% { transform: scaleX(1.4); opacity: 0; }
        }

        ${reducedMotion(`
          .cyborg-fig { animation: none; opacity: 0.8; transform: none; }
          .cyborg-eye, .cyborg-muzzle { animation: none; opacity: 1; }
          .cyborg-blast { animation: none; opacity: 0; }
        `)}
      `}</style>
    </div>
  );
}
