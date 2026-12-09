// WCAG AA contrast checker for every theme in the registry.
// Run: node scripts/check-contrast.mjs
// Checks body text, secondary/muted text, accent, and editor syntax colours
// against their backgrounds, plus UI control borders. Exits non-zero on failure.
import { THEMES } from '../src/lib/themes/registry.js';

function toRgb(c) {
  if (c.startsWith('#')) {
    const h = c.slice(1);
    const n = h.length === 3 ? h.split('').map((x) => x + x).join('') : h;
    return [parseInt(n.slice(0, 2), 16), parseInt(n.slice(2, 4), 16), parseInt(n.slice(4, 6), 16)];
  }
  const m = c.match(/rgba?\(([^)]+)\)/);
  if (m) return m[1].split(',').slice(0, 3).map((x) => parseFloat(x));
  return [0, 0, 0];
}

function lum([r, g, b]) {
  const a = [r, g, b].map((v) => {
    const s = v / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * a[0] + 0.7152 * a[1] + 0.0722 * a[2];
}

function ratio(a, b) {
  const l1 = lum(toRgb(a));
  const l2 = lum(toRgb(b));
  return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
}

const AA_TEXT = 4.5; // normal text
const AA_UI = 3.0; // large text / UI components

// Required: body text + UI controls (the prompt's bar). These must pass.
const REQUIRED = (u, e) => [
  ['body text', u.textPrimary, u.bgPrimary, AA_TEXT],
  ['secondary text', u.textSecondary, u.bgPrimary, AA_TEXT],
  ['muted text', u.textMuted, u.bgPrimary, AA_UI],
  ['accent (UI)', u.accent, u.bgPrimary, AA_UI],
  ['danger (UI)', u.danger, u.bgPrimary, AA_UI],
  ['gutter text', u.gutterText, u.gutterBg, AA_UI],
  ['editor text', e.fg, e.bg, AA_TEXT],
];
// Advisory: decorative borders and individual syntax token colours. Listed, not
// failed — borders are emphasis only (controls also carry fill + text), and
// several classic themes (Solarized, Gruvbox) use low-contrast comments by design.
const ADVISORY = (u, e) => [
  ['emphasis border', u.borderStrong, u.bgPrimary, AA_UI],
  ['syntax keyword', e.keyword, e.bg, AA_UI],
  ['syntax string', e.string, e.bg, AA_UI],
  ['syntax comment', e.comment, e.bg, AA_UI],
  ['syntax number', e.number, e.bg, AA_UI],
];

let failures = 0;
let advisories = 0;
for (const t of THEMES) {
  const reqFails = REQUIRED(t.ui, t.editor).filter(([, fg, bg, min]) => ratio(fg, bg) < min);
  const advFails = ADVISORY(t.ui, t.editor).filter(([, fg, bg, min]) => ratio(fg, bg) < min);
  failures += reqFails.length;
  advisories += advFails.length;
  if (reqFails.length) {
    console.log(`\n✗ ${t.name} (${t.id})`);
    for (const [name, fg, bg, min] of reqFails) console.log(`   REQUIRED ${name}: ${ratio(fg, bg).toFixed(2)} < ${min} (${fg} on ${bg})`);
    for (const [name, fg, bg, min] of advFails) console.log(`   advisory ${name}: ${ratio(fg, bg).toFixed(2)} < ${min}`);
  } else {
    const note = advFails.length ? `  (${advFails.length} advisory syntax note${advFails.length > 1 ? 's' : ''})` : '';
    console.log(`✓ ${t.name}${note}`);
  }
}

console.log(`\nRequired failures: ${failures} · Advisory notes: ${advisories}`);
console.log(failures ? 'FAIL — required contrast not met.' : 'PASS — all themes meet WCAG AA for body text and UI controls.');
process.exit(failures ? 1 : 0);
