/* ----------------------------- color helpers ----------------------------- */

export const clamp = (n, lo, hi) => Math.min(hi, Math.max(lo, n));
export const round = (n) => Math.round(n);

// Normalize a channel 0..255 to a 2-digit hex.
export const hex2 = (n) => clamp(round(n), 0, 255).toString(16).padStart(2, '0');

// {r,g,b} -> "#rrggbb"
export function rgbToHex({ r, g, b }) {
  return `#${hex2(r)}${hex2(g)}${hex2(b)}`;
}

// {r,g,b} (0..255) -> {h,s,l} (h:0..360, s/l:0..100)
export function rgbToHsl({ r, g, b }) {
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;
  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  const d = max - min;
  let h = 0;
  if (d !== 0) {
    if (max === rn) h = ((gn - bn) / d) % 6;
    else if (max === gn) h = (bn - rn) / d + 2;
    else h = (rn - gn) / d + 4;
    h *= 60;
    if (h < 0) h += 360;
  }
  const l = (max + min) / 2;
  const s = d === 0 ? 0 : d / (1 - Math.abs(2 * l - 1));
  return { h: round(h), s: round(s * 100), l: round(l * 100) };
}

// {h,s,l} -> {r,g,b}
export function hslToRgb({ h, s, l }) {
  const hn = ((h % 360) + 360) % 360;
  const sn = clamp(s, 0, 100) / 100;
  const ln = clamp(l, 0, 100) / 100;
  const c = (1 - Math.abs(2 * ln - 1)) * sn;
  const x = c * (1 - Math.abs(((hn / 60) % 2) - 1));
  const m = ln - c / 2;
  let r = 0;
  let g = 0;
  let b = 0;
  if (hn < 60) [r, g, b] = [c, x, 0];
  else if (hn < 120) [r, g, b] = [x, c, 0];
  else if (hn < 180) [r, g, b] = [0, c, x];
  else if (hn < 240) [r, g, b] = [0, x, c];
  else if (hn < 300) [r, g, b] = [x, 0, c];
  else [r, g, b] = [c, 0, x];
  return { r: round((r + m) * 255), g: round((g + m) * 255), b: round((b + m) * 255) };
}

// Parse a hex string (#rgb / #rrggbb, with or without '#') -> {r,g,b} | null
export function parseHex(str) {
  const m = str.trim().replace(/^#/, '');
  if (/^[0-9a-f]{3}$/i.test(m)) {
    return {
      r: parseInt(m[0] + m[0], 16),
      g: parseInt(m[1] + m[1], 16),
      b: parseInt(m[2] + m[2], 16),
    };
  }
  if (/^[0-9a-f]{6}$/i.test(m)) {
    return {
      r: parseInt(m.slice(0, 2), 16),
      g: parseInt(m.slice(2, 4), 16),
      b: parseInt(m.slice(4, 6), 16),
    };
  }
  return null;
}

// Parse "rgb(r,g,b)" / "r,g,b" / "r g b" (optional alpha ignored) -> {r,g,b}|null
export function parseRgb(str) {
  const m = str
    .trim()
    .replace(/^rgba?\s*\(/i, '')
    .replace(/\)\s*$/, '');
  const parts = m.split(/[\s,/]+/).filter(Boolean);
  if (parts.length < 3) return null;
  const nums = parts.slice(0, 3).map((p) => {
    if (p.endsWith('%')) return (parseFloat(p) / 100) * 255;
    return parseFloat(p);
  });
  if (nums.some((n) => !Number.isFinite(n))) return null;
  return { r: clamp(nums[0], 0, 255), g: clamp(nums[1], 0, 255), b: clamp(nums[2], 0, 255) };
}

// Parse "hsl(h,s%,l%)" / "h,s,l" -> {r,g,b}|null
export function parseHsl(str) {
  const m = str
    .trim()
    .replace(/^hsla?\s*\(/i, '')
    .replace(/\)\s*$/, '');
  const parts = m.split(/[\s,/]+/).filter(Boolean);
  if (parts.length < 3) return null;
  const h = parseFloat(parts[0]);
  const s = parseFloat(parts[1]);
  const l = parseFloat(parts[2]);
  if ([h, s, l].some((n) => !Number.isFinite(n))) return null;
  return hslToRgb({ h, s, l });
}

// Robustly parse any supported color string -> {r,g,b} | null
export function parseColor(str) {
  if (!str) return null;
  const s = str.trim();
  if (/^#?[0-9a-f]{3}([0-9a-f]{3})?$/i.test(s)) return parseHex(s);
  if (/^hsla?\s*\(/i.test(s)) return parseHsl(s);
  if (/^rgba?\s*\(/i.test(s)) return parseRgb(s);
  // Bare triples: assume rgb (most common for pasted values).
  if (/^[\d.\s,/%]+$/.test(s)) return parseRgb(s);
  return null;
}

export const rgbString = ({ r, g, b }) => `rgb(${round(r)}, ${round(g)}, ${round(b)})`;
export const hslString = ({ h, s, l }) => `hsl(${round(h)}, ${round(s)}%, ${round(l)}%)`;

/* --------------------------- contrast (WCAG) ------------------------------ */

export function lum([r, g, b]) {
  const a = [r, g, b].map((v) => {
    const s = v / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * a[0] + 0.7152 * a[1] + 0.0722 * a[2];
}

export function contrastRatio(fg, bg) {
  const lf = lum([fg.r, fg.g, fg.b]);
  const lb = lum([bg.r, bg.g, bg.b]);
  return (Math.max(lf, lb) + 0.05) / (Math.min(lf, lb) + 0.05);
}
