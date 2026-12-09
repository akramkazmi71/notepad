// Map a theme's `ui` object to the CSS custom properties the app uses.
const VAR_MAP = {
  bgPrimary: '--bg-primary',
  bgSecondary: '--bg-secondary',
  bgTertiary: '--bg-tertiary',
  textPrimary: '--text-primary',
  textSecondary: '--text-secondary',
  textMuted: '--text-muted',
  accent: '--accent-primary',
  accentHover: '--accent-hover',
  border: '--border-color',
  borderStrong: '--border-strong',
  inputBg: '--input-bg',
  gutterBg: '--gutter-bg',
  gutterText: '--gutter-text',
  activeLine: '--active-line',
  activeGutter: '--active-gutter',
  danger: '--danger',
  success: '--success',
  focus: '--focus-ring',
};

export function themeToCssVars(theme) {
  const vars = {};
  for (const [key, cssVar] of Object.entries(VAR_MAP)) {
    if (theme.ui[key] != null) vars[cssVar] = theme.ui[key];
  }
  return vars;
}
