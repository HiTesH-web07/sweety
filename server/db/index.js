import { readFile } from 'node:fs/promises';
import pg from 'pg';
import { config } from '../config.js';

// By default pg turns a DATE into a JavaScript Date in the server's time zone,
// which can move it to the day before. Keep it as the "YYYY-MM-DD" string.
pg.types.setTypeParser(pg.types.builtins.DATE, (value) => value);

export const pool = new pg.Pool({ connectionString: config.databaseUrl });

// Without this listener, a dropped idle connection would crash the server.
pool.on('error', (error) => console.error('Idle database connection failed:', error.message));

export async function createTables() {
  const schema = await readFile(new URL('./schema.sql', import.meta.url), 'utf8');
  await pool.query(schema);
}

/** True when a query failed because of the named UNIQUE constraint. */
export function isUniqueViolation(error, constraint) {
  return error.code === '23505' && error.constraint === constraint;
}
