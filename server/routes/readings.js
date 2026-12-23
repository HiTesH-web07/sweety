import { Router } from 'express';
import { getMonthRange, getToday, isValidMonth } from '../../shared/dates.js';
import { validateReading } from '../../shared/readings.js';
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

// GET /api/readings?month=2026-10
readingsRouter.get('/', async (req, res) => {
  const month = req.query.month ?? getUserToday(req).slice(0, 7);
  if (!isValidMonth(month)) throw new AppError(400, 'Month must look like 2026-10.');
  res.json(await readings.listReadings(req.userId, getMonthRange(month)));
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
