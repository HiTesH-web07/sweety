import { Router } from 'express';
import { rateLimit } from 'express-rate-limit';
import { validateRegistration } from '../../shared/users.js';
import { AppError, throwIfInvalid } from '../errors.js';
import { endSession, requireLogin, startSession } from '../middleware/auth.js';
import { checkLogin, createUser, findUser } from '../services/users.js';

export const authRouter = Router();

// Slows down password guessing. Only failed attempts count.
const limitFailedAttempts = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 20,
  skipSuccessfulRequests: true,
  handler: () => {
    throw new AppError(429, 'Too many attempts. Please try again in 15 minutes.');
  },
});

authRouter.post('/register', limitFailedAttempts, async (req, res) => {
  throwIfInvalid(validateRegistration(req.body));
  const user = await createUser(req.body);
  startSession(res, user.id);
  res.status(201).json(user);
});

authRouter.post('/login', limitFailedAttempts, async (req, res) => {
  const user = await checkLogin(req.body);
  startSession(res, user.id);
  res.json(user);
});

authRouter.post('/logout', (req, res) => {
  endSession(res);
  res.sendStatus(204);
});

authRouter.get('/me', requireLogin, async (req, res) => {
  const user = await findUser(req.userId);
  if (!user) throw new AppError(401, 'Please log in to continue.');
  res.json(user);
});
