// Shared timezone math and zone-list handling used by the Timezone and
// World Clock apps. Pure helpers only — no React or DOM dependencies.

// A curated fallback of ~40 common IANA zones for engines lacking
// Intl.supportedValuesOf('timeZone').
export const FALLBACK = [
  'UTC',
  'America/New_York',
  'America/Chicago',
  'America/Denver',
  'America/Los_Angeles',
  'America/Anchorage',
  'America/Phoenix',
  'America/Toronto',
  'America/Mexico_City',
  'America/Bogota',
  'America/Sao_Paulo',
  'America/Argentina/Buenos_Aires',
  'Atlantic/Reykjavik',
  'Europe/London',
  'Europe/Dublin',
  'Europe/Lisbon',
  'Europe/Paris',
  'Europe/Madrid',
  'Europe/Berlin',
  'Europe/Rome',
  'Europe/Amsterdam',
  'Europe/Zurich',
  'Europe/Athens',
  'Europe/Istanbul',
  'Europe/Moscow',
  'Africa/Cairo',
  'Africa/Lagos',
  'Africa/Johannesburg',
  'Africa/Nairobi',
  'Asia/Jerusalem',
  'Asia/Dubai',
  'Asia/Karachi',
  'Asia/Kolkata',
  'Asia/Kathmandu',
  'Asia/Dhaka',
  'Asia/Bangkok',
  'Asia/Jakarta',
  'Asia/Singapore',
  'Asia/Hong_Kong',
  'Asia/Shanghai',
  'Asia/Tokyo',
  'Asia/Seoul',
  'Australia/Perth',
  'Australia/Sydney',
  'Pacific/Auckland',
  'Pacific/Honolulu',
];

export const SUPPORTED =
  typeof Intl.supportedValuesOf === 'function'
    ? Intl.supportedValuesOf('timeZone')
    : FALLBACK;

// Some engines (e.g. V8) omit 'UTC' from supportedValuesOf — ensure it (and a
// couple of common aliases) are always selectable, with UTC pinned to the top.
export const ALL = ['UTC', ...SUPPORTED.filter((z) => z !== 'UTC' && z !== 'Etc/UTC')];

// Offset (ms) of `timeZone` at the given instant.
export function tzOffsetMs(timeZone, date) {
  const dtf = new Intl.DateTimeFormat('en-US', {
    timeZone,
    hour12: false,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });
  const p = {};
  for (const part of dtf.formatToParts(date)) p[part.type] = part.value;
  const asUTC = Date.UTC(
    +p.year,
    +p.month - 1,
    +p.day,
    p.hour === '24' ? 0 : +p.hour,
    +p.minute,
    +p.second
  );
  return asUTC - date.getTime();
}

// Instant (Date) for a wall-clock time interpreted in `timeZone`.
export function wallTimeToInstant({ y, mo, d, h, mi }, timeZone) {
  const guess = Date.UTC(y, mo - 1, d, h, mi, 0);
  const offset = tzOffsetMs(timeZone, new Date(guess));
  return new Date(guess - offset);
}

// Offset label like "GMT+5:30" for a zone at an instant.
export function offsetLabel(timeZone, date) {
  const mins = Math.round(tzOffsetMs(timeZone, date) / 60000);
  const sign = mins >= 0 ? '+' : '-';
  const a = Math.abs(mins);
  return `GMT${sign}${Math.floor(a / 60)}:${String(a % 60).padStart(2, '0')}`;
}

// Friendly city label: last path segment, underscores to spaces.
export function cityLabel(zone) {
  const seg = zone.split('/').pop() || zone;
  return seg.replace(/_/g, ' ');
}
