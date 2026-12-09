import { getTheme } from './registry';
import { themeToCssVars } from './tokens';

const BOOT_KEY = 'textpad.themeVars';

// Apply a theme's CSS variables to :root and persist them so the inline boot
// script in index.html can paint them before the app loads (no theme flash).
export function applyTheme(id) {
  const theme = getTheme(id);
  const vars = themeToCssVars(theme);
  const root = document.documentElement;
  for (const [k, v] of Object.entries(vars)) root.style.setProperty(k, v);
  document.body.setAttribute('data-theme', theme.base);
  document.body.setAttribute('data-theme-id', id);
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute('content', theme.ui.bgPrimary);
  try {
    localStorage.setItem(BOOT_KEY, JSON.stringify({ base: theme.base, vars }));
  } catch {
    // ignore storage errors
  }
}
