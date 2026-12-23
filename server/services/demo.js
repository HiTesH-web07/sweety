import { addDays, getToday } from '../../shared/dates.js';
import { SLOT_IDS } from '../../shared/readings.js';
import { pool } from '../db/index.js';
import { createUser } from './users.js';

export const DEMO_USER = { name: 'Demo User', email: 'demo@sweety.app', password: 'Demo@1234' };

const DAYS_OF_HISTORY = 75;
// A typical value for each slot, in the same order as SLOT_IDS.
const TYPICAL_VALUES = [108, 152, 164, 146];

/** Made-up readings that look natural and are the same on every run for a given day. */
function buildReadings(today) {
  const readings = [];
  for (let daysAgo = DAYS_OF_HISTORY; daysAgo >= 0; daysAgo -= 1) {
    SLOT_IDS.forEach((slot, index) => {
      const isStillToCome = daysAgo === 0 && index >= 2;
      const isMissed = daysAgo > 0 && (daysAgo * 7 + index * 5) % 13 === 0;
      if (isStillToCome || isMissed) return;

      const wave = Math.sin(daysAgo * 0.45 + index) * 14;
      const jitter = ((daysAgo * 37 + index * 53) % 23) - 11;
      const value = Math.round(TYPICAL_VALUES[index] + wave + jitter);
      readings.push({ date: addDays(today, -daysAgo), slot, value });
    });
  }
  return readings;
}

/** Creates the demo user with fresh sample readings, replacing an earlier demo user. */
export async function seedDemoUser() {
  await pool.query('DELETE FROM users WHERE email = $1', [DEMO_USER.email]);
  const user = await createUser(DEMO_USER);
  const readings = buildReadings(getToday());

  await pool.query(
    `INSERT INTO readings (user_id, reading_date, slot, value)
     SELECT $1, * FROM unnest($2::date[], $3::text[], $4::int[])`,
    [
      user.id,
      readings.map((reading) => reading.date),
      readings.map((reading) => reading.slot),
      readings.map((reading) => reading.value),
    ],
  );
  return readings.length;
}

export async function demoUserExists() {
  const { rowCount } = await pool.query('SELECT 1 FROM users WHERE email = $1', [DEMO_USER.email]);
  return rowCount > 0;
}
