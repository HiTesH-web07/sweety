import jwt from 'jsonwebtoken';
import { config } from '../config.js';
import { AppError } from '../errors.js';

const COOKIE_NAME = 'sweety_session';
const SESSION_DAYS = 7;

const cookieOptions = {
  httpOnly: true, // JavaScript in the page cannot read the token.
  sameSite: 'lax', // Other sites cannot send it with their own POST, PUT or DELETE requests.
  secure: config.isProduction,
};

export function startSession(res, userId) {
  const token = jwt.sign({}, config.jwtSecret, {
    subject: String(userId),
    expiresIn: `${SESSION_DAYS}d`,
  });
  res.cookie(COOKIE_NAME, token, { ...cookieOptions, maxAge: SESSION_DAYS * 24 * 60 * 60 * 1000 });
}

export function endSession(res) {
  res.clearCookie(COOKIE_NAME, cookieOptions);
}

/** Lets only logged-in users through and sets req.userId. */
export function requireLogin(req, res, next) {
  try {
    const payload = jwt.verify(req.cookies[COOKIE_NAME], config.jwtSecret, {
      algorithms: ['HS256'],
    });
    req.userId = Number(payload.sub);
  } catch {
    throw new AppError(401, 'Please log in to continue.');
  }
  next();
}
