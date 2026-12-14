import { load } from '../storage';
import { getTheme } from './registry';

export const DEFAULT_THEME_SETTINGS = {
  mode: 'system', // 'light' | 'dark' | 'system'
  light: 'textpad-light',
  dark: 'textpad-dark',
};

export function prefersDark() {
  return typeof window !== 'undefined' && window.matchMedia('(prefers-color-scheme: dark)').matches;
}

// Resolve the active theme id from the user's settings + OS preference.
export function resolveThemeId(settings, dark = prefersDark()) {
  const s = settings ?? DEFAULT_THEME_SETTINGS;
  if (s.mode === 'light') return s.light;
  if (s.mode === 'dark') return s.dark;
  return dark ? s.dark : s.light;
}

// Load settings, migrating the legacy 'theme' value ('light' | 'dark') so
// existing users keep their preference.
export function loadThemeSettings() {
  const stored = load('themeSettings', null);
  if (stored && stored.mode) return { ...DEFAULT_THEME_SETTINGS, ...stored };
  const legacy = load('theme', null); // 'light' | 'dark'
  if (legacy === 'light' || legacy === 'dark') {
    return { ...DEFAULT_THEME_SETTINGS, mode: legacy };
  }
  return { ...DEFAULT_THEME_SETTINGS };
}

// Picking a theme updates the slot for its base AND switches the mode to that
// base, so the chosen theme always applies immediately (even from System mode,
// where an OS/theme mismatch would otherwise hide it). The light/dark slots are
// still remembered, so switching back to System restores OS-driven auto-switch.
export function pickTheme(settings, id) {
  const theme = getTheme(id);
  return { ...settings, [theme.base]: id, mode: theme.base };
}
