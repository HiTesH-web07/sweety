import { addDays, getToday } from '../../shared/dates.js';

export const userTimeZone = Intl.DateTimeFormat().resolvedOptions().timeZone;

export const getUserToday = () => getToday(userTimeZone);

const format = (date, options) =>
  new Intl.DateTimeFormat('en-GB', { ...options, timeZone: 'UTC' }).format(
    new Date(`${date}T00:00:00Z`),
  );

/** "15 Oct 2026" */
export const formatDate = (date) =>
  format(date, { day: 'numeric', month: 'short', year: 'numeric' });

/** "15 Oct" */
export const formatDay = (date) => format(date, { day: 'numeric', month: 'short' });

/** "Thursday 15 October 2026" */
export const formatLongDate = (date) =>
  format(date, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });

/** "Today", "Yesterday" or "15 Oct 2026" */
export function formatRelativeDate(date) {
  const today = getUserToday();
  if (date === today) return 'Today';
  if (date === addDays(today, -1)) return 'Yesterday';
  return formatDate(date);
}

/** "1 Oct – 15 Oct 2026", or one date when both ends are the same day. */
export const formatRange = ({ from, to }) =>
  from === to ? formatDate(from) : `${formatDay(from)} – ${formatDate(to)}`;

/** Every date between two dates, both included. */
export function listDays({ from, to }) {
  const days = [];
  for (let day = from; day <= to; day = addDays(day, 1)) days.push(day);
  return days;
}
