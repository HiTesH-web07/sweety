import '@testing-library/jest-dom/vitest';
import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { addDays } from '../../../shared/dates.js';
import { api, ApiError } from '../api.js';
import { getUserToday } from '../dates.js';
import DeleteReading from './DeleteReading.jsx';
import ReadingForm from './ReadingForm.jsx';

// The forms are tested on their own, without a server or a logged-in user.
vi.mock('../AuthContext.jsx', () => ({
  useAuth: () => ({ handleError: (error) => error.message }),
}));

const today = getUserToday();
const onSaved = vi.fn();
const onDeleted = vi.fn();
const onCancel = vi.fn();

const valueInput = () => screen.getByLabelText('Glucose (mg/dl)');
const addButton = () => screen.getByRole('button', { name: 'Add reading' });

function renderForm(initial = { date: today, slot: 'morning' }) {
  render(<ReadingForm initial={initial} onSaved={onSaved} onCancel={onCancel} />);
  return userEvent.setup();
}

beforeEach(() => {
  vi.spyOn(api, 'addReading').mockImplementation(async (reading) => ({ id: 1, ...reading }));
  vi.spyOn(api, 'updateReading').mockImplementation(async (id, reading) => ({ id, ...reading }));
  vi.spyOn(api, 'deleteReading').mockResolvedValue(null);
});
afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  vi.clearAllMocks();
});

test('asks for a value when it is empty', async () => {
  const user = renderForm();
  await user.click(addButton());
  expect(screen.getByText('Please enter a glucose value.')).toBeInTheDocument();
  expect(valueInput()).toBeInvalid();
  expect(api.addReading).not.toHaveBeenCalled();
});

test.each(['39', '601', 'abc'])('refuses the value %s', async (text) => {
  const user = renderForm();
  await user.type(valueInput(), text);
  await user.click(addButton());
  expect(screen.getByText('Value must be between 40 and 600 mg/dl.')).toBeInTheDocument();
  expect(api.addReading).not.toHaveBeenCalled();
});

test('refuses a date in the future', async () => {
  const user = renderForm({ date: addDays(today, 1), slot: 'morning' });
  await user.type(valueInput(), '120');
  await user.click(addButton());
  expect(screen.getByText('Date cannot be in the future.')).toBeInTheDocument();
  expect(api.addReading).not.toHaveBeenCalled();
});

test('asks for a time slot when none was chosen', async () => {
  const user = renderForm({ date: today });
  await user.type(valueInput(), '120');
  await user.click(addButton());
  expect(screen.getByText('Please choose a time slot.')).toBeInTheDocument();
  expect(api.addReading).not.toHaveBeenCalled();
});

test('saves a valid reading in the chosen slot', async () => {
  const user = renderForm();
  await user.click(screen.getByRole('radio', { name: 'After lunch' }));
  await user.type(valueInput(), '142');
  await user.click(addButton());
  expect(api.addReading).toHaveBeenCalledWith({ date: today, slot: 'after_lunch', value: 142 });
  expect(onSaved).toHaveBeenCalledWith({ id: 1, date: today, slot: 'after_lunch', value: 142 });
});

test("shows the server's message, and clears it when the user changes something", async () => {
  const message = 'You already have a Morning (fasting) reading for this date.';
  api.addReading.mockRejectedValue(new ApiError(409, message, { slot: message }));

  const user = renderForm();
  await user.type(valueInput(), '142');
  await user.click(addButton());
  expect(await screen.findByText(message)).toBeInTheDocument();
  expect(onSaved).not.toHaveBeenCalled();

  await user.click(screen.getByRole('radio', { name: 'After dinner' }));
  expect(screen.queryByText(message)).not.toBeInTheDocument();
});

test('edits a reading that already exists', async () => {
  const user = renderForm({ id: 7, date: today, slot: 'morning', value: 100 });
  expect(valueInput()).toHaveValue('100');
  await user.clear(valueInput());
  await user.type(valueInput(), '95');
  await user.click(screen.getByRole('button', { name: 'Save changes' }));
  expect(api.updateReading).toHaveBeenCalledWith(7, { date: today, slot: 'morning', value: 95 });
});

test('deletes a reading only after the user confirms', async () => {
  const reading = { id: 7, date: today, slot: 'morning', value: 100 };
  render(<DeleteReading reading={reading} onDeleted={onDeleted} onCancel={onCancel} />);
  const user = userEvent.setup();

  await user.click(screen.getByRole('button', { name: 'Keep reading' }));
  expect(api.deleteReading).not.toHaveBeenCalled();
  expect(onCancel).toHaveBeenCalled();

  await user.click(screen.getByRole('button', { name: 'Delete' }));
  expect(api.deleteReading).toHaveBeenCalledWith(7);
  expect(onDeleted).toHaveBeenCalled();
});
