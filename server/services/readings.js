import { getMonthRange } from '../../shared/dates.js';
import { MAX_READINGS_PER_DAY, MESSAGES, SLOT_IDS } from '../../shared/readings.js';
import { isUniqueViolation, pool } from '../db/index.js';
import { AppError } from '../errors.js';

const COLUMNS = 'id, reading_date AS date, slot, value';

/** One user's readings between two dates (both included), oldest first, in slot order. */
export async function listReadings(userId, { from, to }) {
  const { rows } = await pool.query(
    `SELECT ${COLUMNS}
     FROM readings
     WHERE user_id = $1 AND reading_date BETWEEN $2 AND $3
     ORDER BY reading_date, array_position($4::text[], slot)`,
    [userId, from, to, SLOT_IDS],
  );
  return rows;
}

/** One page of a user's readings, newest first. `month` ("YYYY-MM") is optional. */
export async function listReadingsPage(userId, { month, page, limit }) {
  const range = month ? getMonthRange(month) : { from: '-infinity', to: 'infinity' };
  const filter = 'WHERE user_id = $1 AND reading_date BETWEEN $2 AND $3';
  const params = [userId, range.from, range.to];

  const [count, readings] = await Promise.all([
    pool.query(`SELECT COUNT(*)::int AS total FROM readings ${filter}`, params),
    pool.query(
      `SELECT ${COLUMNS} FROM readings ${filter}
       ORDER BY reading_date DESC, array_position($4::text[], slot) DESC
       LIMIT $5 OFFSET $6`,
      [...params, SLOT_IDS, limit, (page - 1) * limit],
    ),
  ]);

  const { total } = count.rows[0];
  return { readings: readings.rows, page, limit, total, totalPages: Math.ceil(total / limit) };
}

const slotTakenError = (slot) => {
  const message = MESSAGES.slotTaken(slot);
  return new AppError(409, message, { slot: message });
};

/**
 * Checks the two rules that depend on the other readings of that day.
 * With 4 slots, a full day also means the slot is taken, so the "only 4" message
 * is checked first: otherwise nobody would ever see it.
 */
async function checkDayHasRoom(userId, { date, slot }, ignoreId = null) {
  const sameDay = await listReadings(userId, { from: date, to: date });
  const others = sameDay.filter((reading) => reading.id !== ignoreId);

  if (others.length >= MAX_READINGS_PER_DAY) {
    throw new AppError(409, MESSAGES.dayFull, { date: MESSAGES.dayFull });
  }
  if (others.some((reading) => reading.slot === slot)) throw slotTakenError(slot);
}

/** Runs an INSERT or UPDATE. If two requests race, the database still refuses the second. */
async function save(sql, params, slot) {
  try {
    const { rows } = await pool.query(sql, params);
    return rows[0];
  } catch (error) {
    if (isUniqueViolation(error, 'one_reading_per_slot')) throw slotTakenError(slot);
    throw error;
  }
}

const notFoundError = () => new AppError(404, 'Reading not found.');

export async function createReading(userId, { date, slot, value }) {
  await checkDayHasRoom(userId, { date, slot });
  return save(
    `INSERT INTO readings (user_id, reading_date, slot, value)
     VALUES ($1, $2, $3, $4) RETURNING ${COLUMNS}`,
    [userId, date, slot, value],
    slot,
  );
}

// Every query below also filters on user_id. Someone else's reading looks the
// same as one that does not exist.

export async function updateReading(userId, id, { date, slot, value }) {
  const { rowCount } = await pool.query('SELECT 1 FROM readings WHERE id = $1 AND user_id = $2', [
    id,
    userId,
  ]);
  if (rowCount === 0) throw notFoundError();

  await checkDayHasRoom(userId, { date, slot }, id);
  const reading = await save(
    `UPDATE readings SET reading_date = $3, slot = $4, value = $5, updated_at = now()
     WHERE id = $1 AND user_id = $2 RETURNING ${COLUMNS}`,
    [id, userId, date, slot, value],
    slot,
  );
  if (!reading) throw notFoundError();
  return reading;
}

export async function deleteReading(userId, id) {
  const { rowCount } = await pool.query('DELETE FROM readings WHERE id = $1 AND user_id = $2', [
    id,
    userId,
  ]);
  if (rowCount === 0) throw notFoundError();
}
