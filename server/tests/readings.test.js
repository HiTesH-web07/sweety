import { afterAll, beforeEach, describe, expect, test } from 'vitest';
import { addDays, getToday } from '../../shared/dates.js';
import { addReading, closeDatabase, registerUser, resetDatabase } from './helpers.js';

const DATE = '2026-10-15';
let client;

beforeEach(async () => {
  await resetDatabase();
  client = await registerUser('Asha');
});
afterAll(closeDatabase);

async function fillDay(date) {
  await addReading(client, date, 'morning', 100).expect(201);
  await addReading(client, date, 'after_breakfast', 140).expect(201);
  await addReading(client, date, 'after_lunch', 150).expect(201);
  await addReading(client, date, 'after_dinner', 130).expect(201);
}

test('adds, lists, edits and deletes a reading', async () => {
  const created = await addReading(client, DATE, 'after_lunch', 142).expect(201);
  expect(created.body).toEqual({ id: 1, date: DATE, slot: 'after_lunch', value: 142 });

  const edited = await client
    .put('/api/readings/1')
    .send({ date: DATE, slot: 'after_dinner', value: 120 })
    .expect(200);
  expect(edited.body).toEqual({ id: 1, date: DATE, slot: 'after_dinner', value: 120 });

  const list = await client.get('/api/readings?month=2026-10').expect(200);
  expect(list.body.readings).toEqual([edited.body]);

  await client.delete('/api/readings/1').expect(204);
  const emptyList = await client.get('/api/readings?month=2026-10').expect(200);
  expect(emptyList.body.readings).toEqual([]);
});

describe('pages', () => {
  test('splits the readings into pages, newest first', async () => {
    await addReading(client, '2026-10-14', 'morning', 101).expect(201);
    await addReading(client, '2026-10-15', 'after_dinner', 103).expect(201);
    await addReading(client, '2026-10-15', 'morning', 102).expect(201);

    const first = await client.get('/api/readings?page=1&limit=2').expect(200);
    expect(first.body).toMatchObject({ page: 1, limit: 2, total: 3, totalPages: 2 });
    expect(first.body.readings.map((reading) => reading.value)).toEqual([103, 102]);

    const second = await client.get('/api/readings?page=2&limit=2').expect(200);
    expect(second.body.readings.map((reading) => reading.value)).toEqual([101]);
  });

  test('uses page 1 and a limit of 20 by default', async () => {
    const { body } = await client.get('/api/readings').expect(200);
    expect(body).toEqual({ readings: [], page: 1, limit: 20, total: 0, totalPages: 0 });
  });

  test.each(['page=0', 'page=abc', 'limit=0', 'limit=1000', 'month=2026-13'])(
    'refuses ?%s',
    async (query) => {
      await client.get(`/api/readings?${query}`).expect(400);
    },
  );
});

describe('value', () => {
  test.each([
    [undefined, 'Please enter a glucose value.'],
    ['', 'Please enter a glucose value.'],
    [39, 'Value must be between 40 and 600 mg/dl.'],
    [601, 'Value must be between 40 and 600 mg/dl.'],
    ['120', 'Value must be between 40 and 600 mg/dl.'],
    [120.5, 'Value must be a whole number, without decimals.'],
  ])('refuses %j', async (value, message) => {
    const { body } = await addReading(client, DATE, 'morning', value).expect(400);
    expect(body.fields.value).toBe(message);
  });

  test('accepts both limits, 40 and 600', async () => {
    await addReading(client, DATE, 'morning', 40).expect(201);
    await addReading(client, DATE, 'after_lunch', 600).expect(201);
  });
});

describe('date', () => {
  test('refuses tomorrow and accepts today', async () => {
    const today = getToday();
    const { body } = await addReading(client, addDays(today, 1), 'morning', 100).expect(400);
    expect(body.fields.date).toBe('Date cannot be in the future.');
    await addReading(client, today, 'morning', 100).expect(201);
  });

  test("uses the user's own time zone to decide what today is", async () => {
    // Kiritimati (UTC+14) and Pago Pago (UTC-11) are never on the same date.
    const date = getToday('Pacific/Kiritimati');
    await addReading(client, date, 'morning', 100)
      .set('X-Timezone', 'Pacific/Pago_Pago')
      .expect(400);
    await addReading(client, date, 'morning', 100)
      .set('X-Timezone', 'Pacific/Kiritimati')
      .expect(201);
  });

  test('refuses a date that does not exist', async () => {
    const { body } = await addReading(client, '2026-02-31', 'morning', 100).expect(400);
    expect(body.fields.date).toBe('Please choose a valid date.');
  });
});

describe('one reading per slot and 4 per day', () => {
  test('refuses a second reading in the same slot', async () => {
    await addReading(client, DATE, 'after_lunch', 142).expect(201);
    const { body } = await addReading(client, DATE, 'after_lunch', 150).expect(409);
    expect(body.message).toBe('You already have an After lunch reading for this date.');
  });

  test('refuses a fifth reading', async () => {
    await fillDay(DATE);
    const { body } = await addReading(client, DATE, 'morning', 100).expect(409);
    expect(body.message).toBe('You can add only 4 readings per day.');
  });

  test('keeps only one of two identical requests sent at the same time', async () => {
    const responses = await Promise.all([
      addReading(client, DATE, 'morning', 100),
      addReading(client, DATE, 'morning', 100),
    ]);
    expect(responses.map((response) => response.status).sort()).toEqual([201, 409]);
  });

  test('still allows changing a value on a full day', async () => {
    await fillDay(DATE);
    await client
      .put('/api/readings/1')
      .send({ date: DATE, slot: 'morning', value: 95 })
      .expect(200);
  });

  test('refuses to move a reading onto a slot that is taken', async () => {
    await addReading(client, DATE, 'morning', 100).expect(201);
    await addReading(client, DATE, 'after_lunch', 142).expect(201);
    const { body } = await client
      .put('/api/readings/2')
      .send({ date: DATE, slot: 'morning', value: 142 })
      .expect(409);
    expect(body.message).toBe('You already have a Morning (fasting) reading for this date.');
  });
});

test("cannot see, change or delete another user's readings", async () => {
  await addReading(client, DATE, 'morning', 100).expect(201);
  const other = await registerUser('Ravi');

  const list = await other.get('/api/readings?month=2026-10').expect(200);
  expect(list.body.readings).toEqual([]);
  const report = await other.get(`/api/reports/daily?date=${DATE}`).expect(200);
  expect(report.body.count).toBe(0);
  await other.put('/api/readings/1').send({ date: DATE, slot: 'morning', value: 50 }).expect(404);
  await other.delete('/api/readings/1').expect(404);

  // Each user has their own 4 slots, and the first user's reading is untouched.
  await addReading(other, DATE, 'morning', 90).expect(201);
  const original = await client.get('/api/readings?month=2026-10').expect(200);
  expect(original.body.readings[0].value).toBe(100);
});
