import { afterAll, beforeEach, describe, expect, test } from 'vitest';
import { REPORT_RANGES } from '../services/reports.js';
import { addReading, closeDatabase, registerUser, resetDatabase } from './helpers.js';

let client;

beforeEach(async () => {
  await resetDatabase();
  client = await registerUser('Asha');
});
afterAll(closeDatabase);

const getReport = async (type, date) =>
  (await client.get(`/api/reports/${type}?date=${date}`).expect(200)).body;

describe('date ranges', () => {
  test.each([
    ['daily', '2026-10-15', '2026-10-15', '2026-10-15'],
    ['month-to-date', '2026-10-15', '2026-10-01', '2026-10-15'],
    ['monthly', '2026-10-15', '2026-09-01', '2026-09-30'],
    ['monthly', '2026-01-10', '2025-12-01', '2025-12-31'], // previous year
    ['monthly', '2024-03-31', '2024-02-01', '2024-02-29'], // leap year
  ])('%s for %s covers %s to %s', (type, date, from, to) => {
    expect(REPORT_RANGES[type](date)).toEqual({ from, to });
  });
});

test('daily report has the figures and lists each reading with its slot', async () => {
  await addReading(client, '2026-10-15', 'after_lunch', 151).expect(201);
  await addReading(client, '2026-10-15', 'morning', 100).expect(201);
  await addReading(client, '2026-10-15', 'after_dinner', 141).expect(201);
  await addReading(client, '2026-10-14', 'morning', 300).expect(201); // another day

  const report = await getReport('daily', '2026-10-15');
  // (100 + 151 + 141) / 3 = 130.666..., rounded to 130.7
  expect(report).toMatchObject({ count: 3, highest: 151, lowest: 100, average: 130.7 });
  expect(report.readings.map(({ slot, value }) => [slot, value])).toEqual([
    ['morning', 100],
    ['after_lunch', 151],
    ['after_dinner', 141],
  ]);
});

test('each report counts only the readings inside its range', async () => {
  await addReading(client, '2026-08-31', 'morning', 600).expect(201); // before September
  await addReading(client, '2026-09-01', 'morning', 90).expect(201);
  await addReading(client, '2026-09-30', 'morning', 110).expect(201);
  await addReading(client, '2026-10-01', 'morning', 120).expect(201);
  await addReading(client, '2026-10-15', 'morning', 125).expect(201);
  await addReading(client, '2026-10-16', 'morning', 500).expect(201); // after the selected date

  expect(await getReport('month-to-date', '2026-10-15')).toMatchObject({
    count: 2,
    highest: 125,
    lowest: 120,
    average: 122.5,
  });
  expect(await getReport('monthly', '2026-10-15')).toMatchObject({
    count: 2,
    highest: 110,
    lowest: 90,
    average: 100,
  });
});

test('a report with no readings has a count of 0 and no figures', async () => {
  expect(await getReport('daily', '2026-10-15')).toMatchObject({
    count: 0,
    highest: null,
    lowest: null,
    average: null,
    readings: [],
  });
});

test('refuses an unknown report and a wrong date', async () => {
  await client.get('/api/reports/yearly?date=2026-10-15').expect(404);
  await client.get('/api/reports/daily?date=15-10-2026').expect(400);
});
