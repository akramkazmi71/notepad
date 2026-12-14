// Live Indian-holidays source: Google's public "Holidays in India" calendar
// (ICS). It's free and needs no key, but sends no CORS header, so it's proxied
// same-origin at /api/in-holidays (Netlify rewrite in prod, Vite proxy in dev).
// Parsed results are cached in localStorage; the fixed-date list in
// indiaHolidays.js is the offline fallback when the fetch is unavailable.
export const HOLIDAYS_URL = '/api/in-holidays';

// Parse an all-day-event ICS into { 'YYYY-MM-DD': 'Name' } (joining same-day
// names with commas). Handles folded lines and basic escapes.
export function parseHolidaysICS(text) {
  const unfolded = text.replace(/\r?\n[ \t]/g, '');
  const lines = unfolded.split(/\r?\n/);
  const map = {};
  let date = null;
  let summary = null;
  let inEvent = false;
  for (const line of lines) {
    if (line === 'BEGIN:VEVENT') {
      inEvent = true;
      date = null;
      summary = null;
    } else if (line === 'END:VEVENT') {
      if (date && summary) map[date] = map[date] ? `${map[date]}, ${summary}` : summary;
      inEvent = false;
    } else if (inEvent && line.startsWith('DTSTART')) {
      const m = line.match(/(\d{4})(\d{2})(\d{2})/);
      if (m) date = `${m[1]}-${m[2]}-${m[3]}`;
    } else if (inEvent && line.startsWith('SUMMARY')) {
      const idx = line.indexOf(':');
      if (idx >= 0) {
        summary = line
          .slice(idx + 1)
          .replace(/\\,/g, ',')
          .replace(/\\;/g, ';')
          .replace(/\\n/g, ' ')
          .trim();
      }
    }
  }
  return map;
}
