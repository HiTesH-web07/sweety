import { addDays, getMonthRange } from '../../shared/dates.js';
import { pool } from '../db/index.js';
import { listReadings } from './readings.js';

const firstOfMonth = (date) => `${date.slice(0, 7)}-01`;

/** The date range each report covers, for the date the user selected. */
export const REPORT_RANGES = {
  daily: (date) => ({ from: date, to: date }),
  'month-to-date': (date) => ({ from: firstOfMonth(date), to: date }),
  monthly: (date) => {
    const lastDayOfPreviousMonth = addDays(firstOfMonth(date), -1);
    return getMonthRange(lastDayOfPreviousMonth.slice(0, 7));
  },
};

export async function getReport(userId, type, date) {
  const { from, to } = REPORT_RANGES[type](date);

  const [summary, readings] = await Promise.all([
    pool.query(
      `SELECT COUNT(*)::int                AS count,
              MAX(value)                   AS highest,
              MIN(value)                   AS lowest,
              ROUND(AVG(value), 1)::float8 AS average
       FROM readings
       WHERE user_id = $1 AND reading_date BETWEEN $2 AND $3`,
      [userId, from, to],
    ),
    listReadings(userId, { from, to }),
  ]);

  // With no readings, count is 0 and the other three are null.
  return { type, from, to, ...summary.rows[0], readings };
}
