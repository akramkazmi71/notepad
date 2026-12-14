import { rootCss, reducedMotion } from './_shared';

export const id = 'nightwing';

export function LogoMark() {
  return (
    <svg className="logo-mark" width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      {/* Nightwing wing symbol */}
      <path d="M12 8 L2 12 Q8 12.5 12 16 Q16 12.5 22 12 Z" fill="#2f7bff" />
      <path d="M12 8 L12 16" stroke="#2f7bff" strokeWidth="1.6" strokeLinecap="round" />
      <path d="M7 11 L4.5 12.2 M17 11 L19.5 12.2" stroke="#2f7bff" strokeWidth="1.2" strokeLinecap="round" />
    </svg>
  );
}

export function Flair() {
  return (
    <div className="nightwing-flair" aria-hidden="true">
      {/* faint wing emblem parked center as crisp watermark */}
      <svg className="nightwing-mark" width="44" height="22" viewBox="0 0 44 22" fill="none">
        <path d="M22 5 L2 12 Q14 12.5 22 18 Q30 12.5 42 12 Z" fill="#2f7bff" />
      </svg>

      {/* acrobat crossing with a mid-air flip */}
      <div className="nightwing-run">
        <div className="nightwing-flip">
          <div className="nightwing-trail nightwing-trail-a" />
          <div className="nightwing-trail nightwing-trail-b" />
          <svg className="nightwing-hero" width="30" height="40" viewBox="0 0 30 40" fill="none">
            {/* chest wing */}
            <ellipse cx="15" cy="20" rx="6.5" ry="11" fill="#0a0e1a" />
            <path d="M15 12 L8 18 Q13 18 15 21 Q17 18 22 18 Z" fill="#2f7bff" />
            {/* head */}
            <circle cx="15" cy="7" r="4.6" fill="#0a0e1a" />
            <rect x="10.8" y="5.4" width="8.4" height="2.2" rx="1.1" fill="#2f7bff" />
            {/* escrima sticks in hands */}
            <rect x="0" y="22" width="15" height="2.4" rx="1.2" fill="#c9d6ff" transform="rotate(34 7 23)" />
            <rect x="15" y="22" width="15" height="2.4" rx="1.2" fill="#c9d6ff" transform="rotate(-34 23 23)" />
            {/* legs */}
            <rect x="9" y="29" width="3.4" height="10" rx="1.7" fill="#0a0e1a" />
            <rect x="17.6" y="29" width="3.4" height="10" rx="1.7" fill="#0a0e1a" />
          </svg>
        </div>
      </div>

      <style>{`
        ${rootCss(id)}

        .nightwing-mark { position: absolute; top: 50%; left: 50%; transform: translate(-50%, -50%); opacity: 0.12; filter: drop-shadow(0 0 2px var(--accent-primary)); }

        .nightwing-run { position: absolute; top: 50%; left: 0; width: 30px; height: 40px; margin-top: -20px; opacity: 0; will-change: transform; animation: nightwing-cross 24s ease-in-out infinite; }
        @keyframes nightwing-cross {
          0% { transform: translateX(-12vw) translateY(6px); opacity: 0; }
          4% { opacity: 0.85; }
          20% { transform: translateX(45vw) translateY(-6px); opacity: 0.85; }
          34% { transform: translateX(104vw) translateY(6px); opacity: 0.85; }
          38% { opacity: 0; }
          100% { transform: translateX(104vw) translateY(6px); opacity: 0; }
        }

        .nightwing-flip { position: absolute; inset: 0; transform-origin: 50% 50%; animation: nightwing-spin 24s ease-in-out infinite; }
        @keyframes nightwing-spin {
          0%, 4% { transform: rotate(-8deg); }
          20% { transform: rotate(360deg); }
          34%, 100% { transform: rotate(712deg); }
        }

        .nightwing-hero { position: absolute; top: 0; left: 0; filter: drop-shadow(0 0 4px var(--accent-primary)) drop-shadow(0 0 2px #2f7bff); }

        .nightwing-trail { position: absolute; top: 20px; left: -40px; width: 54px; height: 5px; border-radius: 5px; background: linear-gradient(90deg, rgba(47,123,255,0) 0%, rgba(47,123,255,0.7) 100%); filter: drop-shadow(0 0 3px #2f7bff); }
        .nightwing-trail-a { transform: rotate(32deg); }
        .nightwing-trail-b { top: 22px; left: 14px; transform: rotate(-32deg); background: linear-gradient(270deg, rgba(47,123,255,0) 0%, rgba(47,123,255,0.7) 100%); }

        ${reducedMotion(`
          .nightwing-run { animation: none; transform: translateX(46vw); opacity: 0.8; }
          .nightwing-flip { animation: none; transform: rotate(0deg); }
          .nightwing-trail { opacity: 0; }
        `)}
      `}</style>
    </div>
  );
}
