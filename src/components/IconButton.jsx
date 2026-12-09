// Icon-only button with a required accessible label and consistent styling.
// `label` drives both aria-label and the native tooltip.
export default function IconButton({
  icon: Icon,
  label,
  onClick,
  active = false,
  pressed,
  className = '',
  size = 18,
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      title={label}
      aria-pressed={pressed}
      className={`icon-btn ${active ? 'active' : ''} ${className}`.trim()}
    >
      <Icon size={size} strokeWidth={1.75} aria-hidden="true" />
    </button>
  );
}
