import {
  BASES,
  parseField,
  formatField,
  groupBinary,
  storedToValue,
  DECIMAL_UNITS,
  BINARY_UNITS,
  ALL_UNITS,
  fmtNum,
} from './numberBase';

const base = (id) => BASES.find((b) => b.id === id);
const BIN = base('bin');
const OCT = base('oct');
const DEC = base('dec');
const HEX = base('hex');

describe('parseField / formatField round-trips', () => {
  // 255 across every base.
  test('hex <-> dec <-> bin <-> oct for 255', () => {
    const fromHex = parseField('FF', HEX);
    expect(fromHex.value).toBe(255n);
    expect(formatField(fromHex.value, DEC)).toBe('255');
    expect(formatField(fromHex.value, BIN)).toBe('11111111');
    expect(formatField(fromHex.value, OCT)).toBe('377');
    expect(formatField(fromHex.value, HEX)).toBe('FF');
  });

  test('dec -> bin -> oct -> hex and back to dec', () => {
    const v = parseField('3735928559', DEC).value; // 0xDEADBEEF
    expect(formatField(v, HEX)).toBe('DEADBEEF');
    expect(formatField(v, BIN)).toBe('11011110101011011011111011101111');
    expect(formatField(v, OCT)).toBe('33653337357');
    // Re-parse each representation and confirm identical BigInt.
    expect(parseField(formatField(v, HEX), HEX).value).toBe(v);
    expect(parseField(formatField(v, BIN), BIN).value).toBe(v);
    expect(parseField(formatField(v, OCT), OCT).value).toBe(v);
    expect(parseField(formatField(v, DEC), DEC).value).toBe(v);
  });

  test('zero round-trips in all bases', () => {
    for (const b of BASES) {
      expect(parseField('0', b).value).toBe(0n);
      expect(formatField(0n, b)).toBe('0');
    }
  });
});

describe('BigInt exactness', () => {
  test('30+ digit decimal value stays exact', () => {
    const big = '123456789012345678901234567890123456789'; // 39 digits
    const v = parseField(big, DEC).value;
    expect(typeof v).toBe('bigint');
    expect(v).toBe(123456789012345678901234567890123456789n);
    // Exceeds Number.MAX_SAFE_INTEGER by far; confirm no float rounding.
    expect(v > BigInt(Number.MAX_SAFE_INTEGER)).toBe(true);
    // Round-trip through hex preserves the exact value.
    const hex = formatField(v, HEX);
    expect(parseField(hex, HEX).value).toBe(v);
    expect(formatField(v, DEC)).toBe(big);
  });
});

describe('prefixes', () => {
  test('0x on hex field', () => {
    expect(parseField('0x1A', HEX).value).toBe(26n);
    expect(parseField('0X1a', HEX).value).toBe(26n);
  });
  test('0o on octal field', () => {
    expect(parseField('0o17', OCT).value).toBe(15n);
  });
  test('0b on binary field', () => {
    expect(parseField('0b1010', BIN).value).toBe(10n);
  });
});

describe('spaces and underscores ignored', () => {
  test('spaces stripped', () => {
    expect(parseField('1111 1111', BIN).value).toBe(255n);
    expect(parseField(' FF ', HEX).value).toBe(255n);
  });
  test('underscores stripped', () => {
    expect(parseField('1_000_000', DEC).value).toBe(1000000n);
    expect(parseField('DE_AD', HEX).value).toBe(57005n);
  });
});

describe('negative values', () => {
  test('leading minus parses and formats', () => {
    expect(parseField('-255', DEC).value).toBe(-255n);
    expect(formatField(-255n, HEX)).toBe('-FF');
    expect(parseField('-FF', HEX).value).toBe(-255n);
  });
  test('leading plus parses as positive', () => {
    expect(parseField('+42', DEC).value).toBe(42n);
  });
});

describe('invalid / empty input', () => {
  test('invalid digit returns an error (never throws)', () => {
    expect(parseField('G', HEX).error).toBe('Invalid hexadecimal digit');
    expect(parseField('2', BIN).error).toBe('Invalid binary digit');
    expect(parseField('8', OCT).error).toBe('Invalid octal digit');
    expect(parseField('abc', DEC).error).toBe('Invalid decimal digit');
  });
  test('empty input flagged as empty', () => {
    expect(parseField('', DEC).empty).toBe(true);
    expect(parseField('   ', DEC).empty).toBe(true);
  });
  test('prefix with no digits is an error', () => {
    expect(parseField('0x', HEX).error).toBe('Enter a value');
  });
});

describe('groupBinary', () => {
  test('groups into 8-bit blocks from the right', () => {
    expect(groupBinary('100000001')).toBe('1 00000001');
    expect(groupBinary('11111111')).toBe('11111111');
    expect(groupBinary('1')).toBe('1');
  });
  test('preserves leading minus', () => {
    expect(groupBinary('-100000001')).toBe('-1 00000001');
  });
});

describe('storedToValue', () => {
  test('parses stored decimal strings', () => {
    expect(storedToValue('42')).toBe(42n);
    expect(storedToValue('-7')).toBe(-7n);
  });
  test('returns null for empty/invalid/nullish', () => {
    expect(storedToValue('')).toBe(null);
    expect(storedToValue(null)).toBe(null);
    expect(storedToValue(undefined)).toBe(null);
    expect(storedToValue('xyz')).toBe(null);
  });
});

describe('byte-size conversions', () => {
  const div = (name, units) => units.find((u) => u[0] === name)[1];

  test('1500 bytes -> decimal 1.5 KB', () => {
    const kb = div('KB', DECIMAL_UNITS);
    expect(1500 / kb).toBe(1.5);
    expect(fmtNum(1500 / kb)).toBe('1.5');
  });

  test('1500 bytes -> binary ~1.46 KiB', () => {
    const kib = div('KiB', BINARY_UNITS);
    expect(1500 / kib).toBeCloseTo(1.4648, 3);
  });

  test('reverse: MB -> bytes', () => {
    const mult = ALL_UNITS.find((u) => u[0] === 'MB')[1];
    expect(5 * mult).toBe(5_000_000);
  });

  test('reverse: MiB -> bytes', () => {
    const mult = ALL_UNITS.find((u) => u[0] === 'MiB')[1];
    expect(1 * mult).toBe(1_048_576);
  });

  test('ALL_UNITS includes bytes plus decimal and binary units', () => {
    expect(ALL_UNITS[0]).toEqual(['B', 1]);
    expect(ALL_UNITS).toEqual(expect.arrayContaining([['KB', 1e3], ['KiB', 1024]]));
  });
});
