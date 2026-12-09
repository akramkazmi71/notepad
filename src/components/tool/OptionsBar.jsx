// Horizontal bar of tool options. Compose with Field/SelectField/CheckField.
export function OptionsBar({ children }) {
  return (
    <div className="options-bar" role="group" aria-label="Options">
      {children}
    </div>
  );
}

export function Field({ label, children }) {
  return (
    <label className="option-field">
      <span className="option-label">{label}</span>
      {children}
    </label>
  );
}

export function SelectField({ label, value, onChange, options }) {
  return (
    <Field label={label}>
      <select value={value} onChange={(e) => onChange(e.target.value)}>
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </Field>
  );
}

export function CheckField({ label, checked, onChange }) {
  return (
    <label className="option-check">
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} />
      <span>{label}</span>
    </label>
  );
}
