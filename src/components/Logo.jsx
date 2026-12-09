// Simple Textpad wordmark: a pen-on-square glyph plus the name.
export default function Logo() {
  return (
    <div className="logo" aria-label="Textpad">
      <svg
        className="logo-mark"
        width="24"
        height="24"
        viewBox="0 0 24 24"
        fill="none"
        aria-hidden="true"
      >
        <rect x="3" y="3" width="18" height="18" rx="5" fill="var(--accent-primary)" />
        <path
          d="M8 15.5l1-3 5.2-5.2a1.4 1.4 0 0 1 2 0l0 0a1.4 1.4 0 0 1 0 2L11 14.5l-3 1z"
          fill="#fff"
        />
      </svg>
      <span className="logo-text">Textpad</span>
    </div>
  );
}
