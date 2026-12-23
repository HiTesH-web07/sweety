import { Router } from 'express';
import { isValidDate } from '../../shared/dates.js';
import { MESSAGES } from '../../shared/readings.js';
import { AppError } from '../errors.js';
import { getReport, REPORT_RANGES } from '../services/reports.js';

export const reportsRouter = Router();

// GET /api/reports/daily?date=2026-10-15 (or month-to-date, or monthly)
reportsRouter.get('/:type', async (req, res) => {
  const { type } = req.params;
  const { date } = req.query;
  if (!Object.hasOwn(REPORT_RANGES, type)) throw new AppError(404, 'Report not found.');
  if (!isValidDate(date))
    throw new AppError(400, MESSAGES.dateRequired, { date: MESSAGES.dateRequired });
  res.json(await getReport(req.userId, type, date));
});
