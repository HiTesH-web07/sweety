import bcrypt from 'bcrypt';
import { config } from '../config.js';
import { isUniqueViolation, pool } from '../db/index.js';
import { AppError } from '../errors.js';

// Each extra round doubles the work. The tests use the minimum to stay fast.
const SALT_ROUNDS = config.isTest ? 4 : 12;

const normalizeEmail = (email) => email.trim().toLowerCase();

export async function createUser({ name, email, password }) {
  const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);
  try {
    const { rows } = await pool.query(
      'INSERT INTO users (name, email, password_hash) VALUES ($1, $2, $3) RETURNING id, name, email',
      [name.trim(), normalizeEmail(email), passwordHash],
    );
    return rows[0];
  } catch (error) {
    if (isUniqueViolation(error, 'users_email_key')) {
      const message = 'An account with this email already exists.';
      throw new AppError(409, message, { email: message });
    }
    throw error;
  }
}

export async function checkLogin({ email, password }) {
  if (typeof email !== 'string' || typeof password !== 'string' || !email || !password) {
    throw new AppError(400, 'Please enter your email and password.');
  }

  const { rows } = await pool.query('SELECT * FROM users WHERE email = $1', [
    normalizeEmail(email),
  ]);
  const user = rows[0];
  const isCorrect = user && (await bcrypt.compare(password, user.password_hash));
  // The same message for both cases, so it does not reveal which emails are registered.
  if (!isCorrect) throw new AppError(401, 'Incorrect email or password.');

  return { id: user.id, name: user.name, email: user.email };
}

export async function findUser(id) {
  const { rows } = await pool.query('SELECT id, name, email FROM users WHERE id = $1', [id]);
  return rows[0];
}
