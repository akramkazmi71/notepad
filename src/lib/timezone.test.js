import {
  offsetLabel,
  wallTimeToInstant,
  cityLabel,
  ALL,
} from './timezone';

describe('offsetLabel', () => {
  it('formats a positive half-hour offset (Asia/Kolkata is fixed +5:30)', () => {
    // Asia/Kolkata has no DST, so the offset is constant.
    expect(offsetLabel('Asia/Kolkata', new Date('2026-06-01T00:00:00Z'))).toBe(
      'GMT+5:30'
    );
  });

  it('formats a zero offset as GMT+0:00', () => {
    expect(offsetLabel('UTC', new Date('2026-06-01T00:00:00Z'))).toBe(
      'GMT+0:00'
    );
  });

  it('formats a negative offset (America/New_York EST is -5:00)', () => {
    // January: no DST in New York, so standard time -5:00.
    expect(
      offsetLabel('America/New_York', new Date('2026-01-15T12:00:00Z'))
    ).toBe('GMT-5:00');
  });
});

describe('wallTimeToInstant', () => {
  it('maps a UTC wall time to the same UTC instant', () => {
    const inst = wallTimeToInstant(
      { y: 2026, mo: 6, d: 1, h: 12, mi: 0 },
      'UTC'
    );
    expect(inst.toISOString()).toBe('2026-06-01T12:00:00.000Z');
  });

  it('maps an Asia/Kolkata (+5:30) wall time to an instant 5.5h earlier in UTC', () => {
    const inst = wallTimeToInstant(
      { y: 2026, mo: 6, d: 1, h: 12, mi: 0 },
      'Asia/Kolkata'
    );
    // 12:00 in Kolkata (+5:30) == 06:30 UTC.
    expect(inst.toISOString()).toBe('2026-06-01T06:30:00.000Z');
  });
});

describe('cityLabel', () => {
  it('returns the last path segment with underscores replaced', () => {
    expect(cityLabel('Asia/Kolkata')).toBe('Kolkata');
    expect(cityLabel('America/New_York')).toBe('New York');
  });

  it('handles a bare zone like UTC', () => {
    expect(cityLabel('UTC')).toBe('UTC');
  });
});

describe('ALL', () => {
  it('pins UTC as the first entry', () => {
    expect(ALL[0]).toBe('UTC');
  });

  it('contains no duplicate UTC entries', () => {
    expect(ALL.filter((z) => z === 'UTC')).toHaveLength(1);
  });
});
