import { rootCss, reducedMotion } from './_shared';

export const id = 'justiceleague';

export function LogoMark() {
  return (
    <svg className="logo-mark" width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      {/* JL shield */}
      <path d="M12 3 L20 6 L20 12 Q20 18.5 12 21.5 Q4 18.5 4 12 L4 6 Z" fill="none" stroke="#ffcf40" strokeWidth="2" />
      <path d="M9.5 8.5 L9.5 15.5 M9.5 8.5 L11.4 8.5 M14.5 8.5 L14.5 15.5 L12.7 15.5" stroke="#2f7bff" strokeWidth="1.5" fill="none" strokeLinecap="round" />
    </svg>
  );
}

export function Flair() {
  return (
    <div className="justiceleague-flair" aria-hidden="true">
      <div className="justiceleague-march">
        {/* Superman S */}
        <svg className="justiceleague-badge" width="28" height="32" viewBox="0 0 30 34" fill="none">
          <path d="M15 2 L27 7 L27 16 Q27 27 15 32 Q3 27 3 16 L3 7 Z" fill="#2f7bff" />
          <path d="M9 11 Q15 8 21 11 Q16 12 12 14 Q18 14 21 17 Q15 20 9 17 Q14 16 18 14 Q12 14 9 11 Z" fill="#ffcf40" />
        </svg>
        {/* Batman bat */}
        <svg className="justiceleague-badge" width="28" height="32" viewBox="0 0 30 34" fill="none">
          <ellipse cx="15" cy="17" rx="13" ry="13" fill="#ffcf40" />
          <path d="M15 11 Q12 11 11 13 Q9 11 6 12 Q8 14 7 17 Q10 15 12 17 L15 22 L18 17 Q20 15 23 17 Q22 14 24 12 Q21 11 19 13 Q18 11 15 11 Z" fill="#0b1020" />
        </svg>
        {/* Wonder Woman WW */}
        <svg className="justiceleague-badge" width="28" height="32" viewBox="0 0 30 34" fill="none">
          <path d="M15 2 L27 7 L27 16 Q27 27 15 32 Q3 27 3 16 L3 7 Z" fill="#e8413a" />
          <path d="M8 10 L11 22 L15 13 L19 22 L22 10 M15 13 L15 24" stroke="#ffcf40" strokeWidth="1.8" fill="none" strokeLinejoin="round" strokeLinecap="round" />
        </svg>
        {/* Flash bolt */}
        <svg className="justiceleague-badge" width="28" height="32" viewBox="0 0 30 34" fill="none">
          <circle cx="15" cy="17" r="13" fill="#ffffff" />
          <path d="M17 6 L9 18 L14 18 L12 28 L21 15 L16 15 Z" fill="#e8413a" />
        </svg>
        {/* Green Lantern ring */}
        <svg className="justiceleague-badge" width="28" height="32" viewBox="0 0 30 34" fill="none">
          <circle cx="15" cy="17" r="13" fill="#0a1f12" />
          <circle cx="15" cy="17" r="8" fill="none" stroke="#2fe36b" strokeWidth="2.4" />
          <rect x="6" y="15.5" width="18" height="3" rx="1.5" fill="#2fe36b" />
        </svg>
        {/* Aquaman trident */}
        <svg className="justiceleague-badge" width="28" height="32" viewBox="0 0 30 34" fill="none">
          <circle cx="15" cy="17" r="13" fill="#1f7a53" />
          <path d="M8 9 L8 12 Q8 15 11 15 M15 8 L15 12 M22 9 L22 12 Q22 15 19 15 M15 12 L15 26 M11 24 L19 24" stroke="#ffcf40" strokeWidth="1.8" fill="none" strokeLinecap="round" />
          <path d="M8 8 L8 10 M22 8 L22 10 M15 7 L15 9" stroke="#ffcf40" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
      </div>

      <style>{`
        ${rootCss(id)}

        .justiceleague-march { position: absolute; top: 50%; left: 0; height: 32px; margin-top: -16px; display: flex; align-items: center; gap: 30px; opacity: 0.6; will-change: transform; animation: justiceleague-parade 18s linear infinite; }
        @keyframes justiceleague-parade {
          0% { transform: translateX(100vw); }
          55% { transform: translateX(-360px); }
          100% { transform: translateX(-360px); }
        }

        .justiceleague-badge { flex: 0 0 auto; filter: drop-shadow(0 0 2px var(--accent-primary)) drop-shadow(0 1px 2px rgba(0,0,0,0.4)); animation: justiceleague-bob 1.8s ease-in-out infinite; }
        .justiceleague-badge:nth-child(2) { animation-delay: 0.2s; }
        .justiceleague-badge:nth-child(3) { animation-delay: 0.4s; }
        .justiceleague-badge:nth-child(4) { animation-delay: 0.6s; }
        .justiceleague-badge:nth-child(5) { animation-delay: 0.8s; }
        .justiceleague-badge:nth-child(6) { animation-delay: 1s; }
        @keyframes justiceleague-bob { 0%, 100% { transform: translateY(1.5px); } 50% { transform: translateY(-1.5px); } }

        ${reducedMotion(`
          .justiceleague-march { animation: none; transform: translateX(26vw); }
          .justiceleague-badge { animation: none; transform: none; }
        `)}
      `}</style>
    </div>
  );
}
