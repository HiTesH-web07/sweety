// Dates are plain "YYYY-MM-DD" strings everywhere (API, database and UI).
// A glucose reading belongs to a calendar day, not to a moment in time, so
// using strings avoids time zone shifts. They also sort and compare correctly.

const DAY_MS = 24 * 60 * 60 * 1000;

const toUtc = (date) => new Date(`${date}T00:00:00Z`);
const toDateString = (utcDate) => utcDate.toISOString().slice(0, 10);

export function isValidDate(date) {
  if (typeof date !== 'string' || !/^(19|20)\d{2}-\d{2}-\d{2}$/.test(date)) return false;
  const parsed = toUtc(date);
  // "2026-02-31" would roll over to March, so check that it comes back unchanged.
  return !Number.isNaN(parsed.getTime()) && toDateString(parsed) === date;
}

export function isValidMonth(month) {
  return typeof month === 'string' && isValidDate(`${month}-01`);
}

export function addDays(date, days) {
  return toDateString(new Date(toUtc(date).getTime() + days * DAY_MS));
}

/** First and last day of a "YYYY-MM" month. */
export function getMonthRange(month) {
  const [year, monthNumber] = month.split('-').map(Number);
  // Day 0 of the next month is the last day of this one.
  const lastDay = new Date(Date.UTC(year, monthNumber, 0));
  return { from: `${month}-01`, to: toDateString(lastDay) };
}

/** Today's date in a time zone such as "Asia/Kolkata". An unknown zone falls back to UTC. */
export function getToday(timeZone = 'UTC', now = new Date()) {
  try {
    // The en-CA locale formats dates as YYYY-MM-DD.
    return new Intl.DateTimeFormat('en-CA', { timeZone }).format(now);
  } catch {
    return getToday('UTC', now);
  }
}
