// The rules for a reading. The React form and the API both use this file, so
// the user sees the same message wherever a rule is checked.
import { isValidDate } from './dates.js';

export const SLOTS = [
  { id: 'morning', label: 'Morning (fasting)' },
  { id: 'after_breakfast', label: 'After breakfast' },
  { id: 'after_lunch', label: 'After lunch' },
  { id: 'after_dinner', label: 'After dinner' },
];
export const SLOT_IDS = SLOTS.map((slot) => slot.id);

const MIN_VALUE = 40;
const MAX_VALUE = 600;
export const MAX_READINGS_PER_DAY = SLOTS.length;

// The most readings one API page can hold: a full month, which the logbook loads at once.
export const MAX_PAGE_SIZE = 31 * MAX_READINGS_PER_DAY;

export const MESSAGES = {
  valueRequired: 'Please enter a glucose value.',
  valueRange: `Value must be between ${MIN_VALUE} and ${MAX_VALUE} mg/dl.`,
  valueWhole: 'Value must be a whole number, without decimals.',
  dateRequired: 'Please choose a valid date.',
  dateFuture: 'Date cannot be in the future.',
  slotRequired: 'Please choose a time slot.',
  dayFull: `You can add only ${MAX_READINGS_PER_DAY} readings per day.`,
  slotTaken: (slotId) => {
    const label = getSlotLabel(slotId);
    const article = /^[aeiou]/i.test(label) ? 'an' : 'a';
    return `You already have ${article} ${label} reading for this date.`;
  },
};

export function getSlotLabel(slotId) {
  return SLOTS.find((slot) => slot.id === slotId)?.label;
}

function getValueError(value) {
  if (value === undefined || value === null || value === '') return MESSAGES.valueRequired;
  if (typeof value !== 'number' || Number.isNaN(value)) return MESSAGES.valueRange;
  if (value < MIN_VALUE || value > MAX_VALUE) return MESSAGES.valueRange;
  if (!Number.isInteger(value)) return MESSAGES.valueWhole;
  return null;
}

function getDateError(date, today) {
  if (!isValidDate(date)) return MESSAGES.dateRequired;
  if (date > today) return MESSAGES.dateFuture;
  return null;
}

/**
 * Checks the rules that need no database.
 * Returns an object with one message per wrong field; it is empty when all is well.
 */
export function validateReading({ date, slot, value }, today) {
  const errors = {};
  const dateError = getDateError(date, today);
  const valueError = getValueError(value);

  if (dateError) errors.date = dateError;
  if (!SLOT_IDS.includes(slot)) errors.slot = MESSAGES.slotRequired;
  if (valueError) errors.value = valueError;
  return errors;
}
