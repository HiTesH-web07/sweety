import { AppError } from '../errors.js';

/** Turns every error into the same JSON shape: { message, fields }. */
// Express recognises an error handler by its four parameters, so `next` must stay.
export function errorHandler(error, req, res, next) {
  if (error instanceof AppError) {
    return res.status(error.status).json({ message: error.message, fields: error.fields });
  }
  // express.json() throws these for a body that is not valid JSON or is too large.
  if (error.type?.startsWith('entity.')) {
    return res.status(error.status).json({ message: 'The request body is not valid.', fields: {} });
  }
  console.error(error);
  return res
    .status(500)
    .json({ message: 'Something went wrong on our side. Please try again.', fields: {} });
}
