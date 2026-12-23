import { Router } from 'express';
import { getToday, isValidMonth } from '../../shared/dates.js';
import { MAX_PAGE_SIZE, validateReading } from '../../shared/readings.js';
import { AppError, throwIfInvalid } from '../errors.js';
import * as readings from '../services/readings.js';

export const readingsRouter = Router();

/** Today where the user is, so someone in India can log a reading at 1 am their time. */
const getUserToday = (req) => getToday(req.get('X-Timezone'));

readingsRouter.param('id', (req, res, next, id) => {
  if (!/^\d{1,9}$/.test(id)) throw new AppError(404, 'Reading not found.');
  req.readingId = Number(id);
  next();
});

/** Reads a whole number from the address, for example ?page=2. */
function readNumber(text, { name, fallback, max }) {
  if (text === undefined) return fallback;
  const number = /^\d+$/.test(text) ? Number(text) : NaN;
  if (!(number >= 1 && number <= max)) {
    throw new AppError(400, `${name} must be a whole number between 1 and ${max}.`);
  }
  return number;
}

// GET /api/readings?page=1&limit=20 (add &month=2026-10 for one month)
readingsRouter.get('/', async (req, res) => {
  const { month } = req.query;
  if (month !== undefined && !isValidMonth(month)) {
    throw new AppError(400, 'Month must look like 2026-10.');
  }
  const page = readNumber(req.query.page, { name: 'Page', fallback: 1, max: 100_000 });
  const limit = readNumber(req.query.limit, { name: 'Limit', fallback: 20, max: MAX_PAGE_SIZE });
  res.json(await readings.listReadingsPage(req.userId, { month, page, limit }));
});

readingsRouter.post('/', async (req, res) => {
  throwIfInvalid(validateReading(req.body, getUserToday(req)));
  res.status(201).json(await readings.createReading(req.userId, req.body));
});

readingsRouter.put('/:id', async (req, res) => {
  throwIfInvalid(validateReading(req.body, getUserToday(req)));
  res.json(await readings.updateReading(req.userId, req.readingId, req.body));
});

readingsRouter.delete('/:id', async (req, res) => {
  await readings.deleteReading(req.userId, req.readingId);
  res.sendStatus(204);
});
