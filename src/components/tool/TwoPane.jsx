// Shared two-pane (input / output) layout with live output. Panes stack on
// narrow screens.
export function TwoPane({ children }) {
  return <div className="two-pane">{children}</div>;
}

export function Pane({ title, actions, children }) {
  return (
    <section className="pane">
      <header className="pane-header">
        <h2 className="pane-title">{title}</h2>
        {actions && <div className="pane-actions">{actions}</div>}
      </header>
      <div className="pane-body">{children}</div>
    </section>
  );
}

// A simple monospace textarea for tool input/output.
export function CodeArea({ value, onChange, placeholder, readOnly = false, ariaLabel }) {
  return (
    <textarea
      className="code-area"
      value={value}
      placeholder={placeholder}
      readOnly={readOnly}
      aria-label={ariaLabel}
      spellCheck={false}
      onChange={onChange ? (e) => onChange(e.target.value) : undefined}
    />
  );
}
