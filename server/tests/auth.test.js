import request from 'supertest';
import { afterAll, beforeEach, expect, test } from 'vitest';
import { app } from '../app.js';
import { pool } from '../db/index.js';
import { closeDatabase, PASSWORD, registerUser, resetDatabase } from './helpers.js';

beforeEach(resetDatabase);
afterAll(closeDatabase);

test('stores the password as a bcrypt hash, not as plain text', async () => {
  await registerUser();
  const { rows } = await pool.query('SELECT password_hash FROM users');
  expect(rows[0].password_hash).toMatch(/^\$2b\$/);
  expect(rows[0].password_hash).not.toContain(PASSWORD);
});

test('logs in with the right password, whatever the case of the email', async () => {
  await registerUser('Asha');
  const client = request.agent(app);
  await client
    .post('/api/auth/login')
    .send({ email: 'ASHA@example.com', password: PASSWORD })
    .expect(200);

  const { body } = await client.get('/api/auth/me').expect(200);
  expect(body).toEqual({ id: 1, name: 'Asha', email: 'asha@example.com' });
});

test('gives the same answer for a wrong password and an unknown email', async () => {
  await registerUser('Asha');
  const login = (email, password) =>
    request(app).post('/api/auth/login').send({ email, password }).expect(401);

  const wrongPassword = await login('asha@example.com', 'wrong-password');
  const unknownEmail = await login('nobody@example.com', PASSWORD);
  expect(wrongPassword.body.message).toBe('Incorrect email or password.');
  expect(unknownEmail.body).toEqual(wrongPassword.body);
});

test('refuses a second account with the same email', async () => {
  await registerUser('Asha');
  const { body } = await request(app)
    .post('/api/auth/register')
    .send({ name: 'Other', email: 'Asha@Example.com', password: PASSWORD })
    .expect(409);
  expect(body.fields.email).toBe('An account with this email already exists.');
});

test('reports every wrong field when signing up', async () => {
  const { body } = await request(app)
    .post('/api/auth/register')
    .send({ name: ' ', email: 'not-an-email', password: 'short' })
    .expect(400);
  expect(Object.keys(body.fields)).toEqual(['name', 'email', 'password']);
});

test('logging out ends the session', async () => {
  const client = await registerUser();
  await client.post('/api/auth/logout').expect(204);
  await client.get('/api/auth/me').expect(401);
});

test('readings and reports need a login', async () => {
  await request(app).get('/api/readings').expect(401);
  await request(app).get('/api/reports/daily?date=2026-10-15').expect(401);
});
