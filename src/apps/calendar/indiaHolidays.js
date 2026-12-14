// Fixed-date Indian national / gazetted holidays — these fall on the same
// calendar date every year, so they can be resolved offline for any year.
//
// Movable religious festivals (Diwali, Holi, Dussehra, Janmashtami, Eid, Guru
// Nanak Jayanti, …) follow lunar calendars and change date every year. They are
// intentionally NOT included: there is no free, keyless, India-covering holiday
// API to fetch them from, and hardcoding guessed dates would be wrong.
const FIXED = {
  '01-01': "New Year's Day",
  '01-26': 'Republic Day',
  '04-14': 'Ambedkar Jayanti',
  '05-01': 'Labour Day',
  '08-15': 'Independence Day',
  '10-02': 'Gandhi Jayanti',
  '12-25': 'Christmas',
};

// Holiday name for a given month (0-based) + day, or null.
export function holidayName(month, day) {
  const mm = String(month + 1).padStart(2, '0');
  const dd = String(day).padStart(2, '0');
  return FIXED[`${mm}-${dd}`] || null;
}
