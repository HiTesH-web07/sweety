// The rules for signing up. Used by both the React form and the API.

export const MIN_PASSWORD_LENGTH = 8;
// bcrypt ignores everything after 72 bytes, so longer passwords are refused.
const MAX_PASSWORD_BYTES = 72;

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validateRegistration({ name, email, password }) {
  const errors = {};

  if (typeof name !== 'string' || !name.trim()) errors.name = 'Please enter your name.';
  else if (name.trim().length > 100) errors.name = 'Name must be 100 characters or fewer.';

  if (typeof email !== 'string' || email.length > 254 || !EMAIL_PATTERN.test(email.trim())) {
    errors.email = 'Please enter a valid email address.';
  }

  if (typeof password !== 'string' || password.length < MIN_PASSWORD_LENGTH) {
    errors.password = `Password must be at least ${MIN_PASSWORD_LENGTH} characters.`;
  } else if (new TextEncoder().encode(password).length > MAX_PASSWORD_BYTES) {
    errors.password = 'Password is too long. Please use 72 characters or fewer.';
  }

  return errors;
}
