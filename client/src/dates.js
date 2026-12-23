import { addDays, getMonthRange, getToday } from '../../shared/dates.js';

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

/** "Thu" */
export const formatWeekday = (date) => format(date, { weekday: 'short' });

/** "October 2026", from "2026-10" */
export const formatMonth = (month) => format(`${month}-01`, { month: 'long', year: 'numeric' });

/** "1 Oct – 15 Oct 2026", or one date when both ends are the same day. */
export const formatRange = ({ from, to }) =>
  from === to ? formatDate(from) : `${formatDay(from)} – ${formatDate(to)}`;

/** The month before (-1) or after (+1) a "YYYY-MM" month. */
export function shiftMonth(month, direction) {
  const { from, to } = getMonthRange(month);
  return (direction < 0 ? addDays(from, -1) : addDays(to, 1)).slice(0, 7);
}

/** Every date between two dates, both included. */
export function listDays({ from, to }) {
  const days = [];
  for (let day = from; day <= to; day = addDays(day, 1)) days.push(day);
  return days;
}
