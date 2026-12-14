// Pure number-base and byte-size logic, extracted from BaseApp so it can be
// unit-tested in isolation. Nothing here touches React or the DOM.

// --- Number base definitions -------------------------------------------------
export const BASES = [
  { id: 'bin', label: 'Binary', radix: 2, prefix: '0b', re: /^[01]+$/, hint: '0b / 0 1' },
  { id: 'oct', label: 'Octal', radix: 8, prefix: '0o', re: /^[0-7]+$/, hint: '0o / 0-7' },
  { id: 'dec', label: 'Decimal', radix: 10, prefix: '', re: /^[0-9]+$/, hint: '0-9' },
  { id: 'hex', label: 'Hexadecimal', radix: 16, prefix: '0x', re: /^[0-9a-fA-F]+$/, hint: '0x / 0-9 A-F' },
];

export const DEC = BASES.find((b) => b.id === 'dec');

// Parse the text typed into a field of base `b` into a BigInt.
// Returns { empty } | { error } | { value }. Never throws.
export function parseField(text, b) {
  let s = String(text).trim().replace(/[\s_]/g, '');
  if (s === '') return { empty: true };

  let neg = false;
  if (s[0] === '-') {
    neg = true;
    s = s.slice(1);
  } else if (s[0] === '+') {
    s = s.slice(1);
  }

  // Strip this base's optional prefix (e.g. 0x on the hex field).
  if (b.prefix && s.toLowerCase().startsWith(b.prefix)) {
    s = s.slice(b.prefix.length);
  }

  if (s === '') return { error: 'Enter a value' };
  if (!b.re.test(s)) return { error: `Invalid ${b.label.toLowerCase()} digit` };

  let value;
  try {
    value = BigInt(b.radix === 10 ? s : b.prefix + s);
  } catch {
    return { error: 'Invalid number' };
  }
  return { value: neg ? -value : value };
}

// Render a BigInt in the given base. Hex is uppercased for readability.
export function formatField(value, b) {
  if (value === null || value === undefined) return '';
  const neg = value < 0n;
  const abs = neg ? -value : value;
  let s = abs.toString(b.radix);
  if (b.radix === 16) s = s.toUpperCase();
  return (neg ? '-' : '') + s;
}

// Group a binary string into 8-bit blocks from the right, e.g. "1 00000001".
export function groupBinary(bin) {
  const neg = bin.startsWith('-');
  let digits = neg ? bin.slice(1) : bin;
  const rem = digits.length % 8;
  const parts = [];
  if (rem) parts.push(digits.slice(0, rem));
  for (let i = rem; i < digits.length; i += 8) parts.push(digits.slice(i, i + 8));
  return (neg ? '-' : '') + parts.join(' ');
}

// Safely turn the persisted decimal string into a BigInt | null.
export function storedToValue(str) {
  if (str === '' || str === null || str === undefined) return null;
  try {
    return BigInt(str);
  } catch {
    return null;
  }
}

// --- Byte-size units ---------------------------------------------------------
export const DECIMAL_UNITS = [
  ['KB', 1e3],
  ['MB', 1e6],
  ['GB', 1e9],
  ['TB', 1e12],
  ['PB', 1e15],
];
export const BINARY_UNITS = [
  ['KiB', 1024],
  ['MiB', 1024 ** 2],
  ['GiB', 1024 ** 3],
  ['TiB', 1024 ** 4],
  ['PiB', 1024 ** 5],
];
// All units (incl. bytes) for the reverse converter's dropdown.
export const ALL_UNITS = [['B', 1], ...DECIMAL_UNITS, ...BINARY_UNITS];

export function fmtNum(n) {
  if (!Number.isFinite(n)) return '—';
  return n.toLocaleString(undefined, { maximumFractionDigits: 4 });
}
