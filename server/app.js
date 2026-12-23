import path from 'node:path';
import cookieParser from 'cookie-parser';
import express from 'express';
import helmet from 'helmet';
import { AppError } from './errors.js';
import { requireLogin } from './middleware/auth.js';
import { errorHandler } from './middleware/errorHandler.js';
import { authRouter } from './routes/auth.js';
import { readingsRouter } from './routes/readings.js';
import { reportsRouter } from './routes/reports.js';

const CLIENT_BUILD = path.resolve(import.meta.dirname, '../dist');

export const app = express();

// The host's proxy sits in front of the app; this makes req.ip the visitor's address.
app.set('trust proxy', 1);
app.use(helmet());
app.use(cookieParser());
app.use(express.json({ limit: '10kb' }));
app.use((req, res, next) => {
  req.body ??= {}; // Express leaves it undefined when no JSON was sent.
  next();
});

app.get('/api/health', (req, res) => res.json({ status: 'ok' }));
app.use('/api/auth', authRouter);
app.use('/api/readings', requireLogin, readingsRouter);
app.use('/api/reports', requireLogin, reportsRouter);
app.use('/api', () => {
  throw new AppError(404, 'Not found.');
});

// In production the server also serves the built React app. Any other address
// gets index.html, so React Router can show the right page.
app.use(express.static(CLIENT_BUILD));
app.get('/{*path}', (req, res) => res.sendFile(path.join(CLIENT_BUILD, 'index.html')));

app.use(errorHandler);
