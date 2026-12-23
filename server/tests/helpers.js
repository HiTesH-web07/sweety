import request from 'supertest';
import { app } from '../app.js';
import { createTables, pool } from '../db/index.js';

export async function resetDatabase() {
  await createTables();
  await pool.query('TRUNCATE users, readings RESTART IDENTITY CASCADE');
}

export const closeDatabase = () => pool.end();

export const PASSWORD = 'correct-horse';

/** Registers a user and returns a client that stays logged in as them. */
export async function registerUser(name = 'Asha') {
  const client = request.agent(app);
  await client
    .post('/api/auth/register')
    .send({ name, email: `${name.toLowerCase()}@example.com`, password: PASSWORD })
    .expect(201);
  return client;
}

export function addReading(client, date, slot, value) {
  return client.post('/api/readings').send({ date, slot, value });
}
