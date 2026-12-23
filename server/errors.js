/** An error that is safe to show to the user. `fields` maps a form field to its message. */
export class AppError extends Error {
  constructor(status, message, fields = {}) {
    super(message);
    this.status = status;
    this.fields = fields;
  }
}

/** Throws a 400 when a validator found problems. */
export function throwIfInvalid(errors) {
  const [firstMessage] = Object.values(errors);
  if (firstMessage) throw new AppError(400, firstMessage, errors);
}
