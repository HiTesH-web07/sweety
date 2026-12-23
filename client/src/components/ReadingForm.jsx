import { useState } from 'react';
import { SLOTS, validateReading } from '../../../shared/readings.js';
import { useAuth } from '../AuthContext.jsx';
import { api } from '../api.js';
import { getUserToday } from '../dates.js';
import Field from './Field.jsx';

/**
 * Adds a reading, or edits one when `initial` has an id.
 * The page gives it a new `key` to start again with another `initial`.
 */
export default function ReadingForm({ initial, autoFocus, onSaved, onDeleted, onCancel }) {
  const { handleError } = useAuth();
  const [date, setDate] = useState(initial.date);
  const [slot, setSlot] = useState(initial.slot);
  const [value, setValue] = useState(String(initial.value ?? ''));
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const isEditing = Boolean(initial.id);

  // After any change the old messages may no longer be true, so clear them.
  const updateWith = (setField) => (event) => {
    setField(event.target.value);
    setErrors({});
    setFormError('');
  };

  /** Runs a request and shows its error, if any, next to the right field. */
  async function send(request) {
    setIsSaving(true);
    try {
      await request();
    } catch (error) {
      const message = handleError(error);
      setErrors(error.fields ?? {});
      if (Object.keys(error.fields ?? {}).length === 0) setFormError(message);
      setIsSaving(false);
    }
  }

  function handleSubmit(event) {
    event.preventDefault();
    const text = value.trim();
    const reading = { date, slot, value: text === '' ? null : Number(text) };
    const problems = validateReading(reading, getUserToday());
    setErrors(problems);
    setFormError('');
    if (Object.keys(problems).length > 0) return;

    send(async () => {
      const saved = isEditing
        ? await api.updateReading(initial.id, reading)
        : await api.addReading(reading);
      onSaved(saved);
    });
  }

  function handleDelete() {
    if (!window.confirm('Delete this reading?')) return;
    send(async () => {
      await api.deleteReading(initial.id);
      onDeleted();
    });
  }

  return (
    <form className="card reading-form" onSubmit={handleSubmit} noValidate>
      <h2>{isEditing ? 'Edit reading' : 'Add a reading'}</h2>
      {formError && (
        <p className="alert" role="alert">
          {formError}
        </p>
      )}
      <Field
        label="Date"
        type="date"
        max={getUserToday()}
        value={date}
        error={errors.date}
        onChange={updateWith(setDate)}
      />
      <Field
        label="Time slot"
        as="select"
        value={slot}
        error={errors.slot}
        onChange={updateWith(setSlot)}
      >
        {SLOTS.map(({ id, label }) => (
          <option key={id} value={id}>
            {label}
          </option>
        ))}
      </Field>
      <Field
        label="Glucose (mg/dl)"
        className="value-input"
        inputMode="numeric"
        autoComplete="off"
        autoFocus={autoFocus}
        value={value}
        error={errors.value}
        onChange={updateWith(setValue)}
      />
      <div className="form-actions">
        <button type="submit" className="button" disabled={isSaving}>
          {isEditing ? 'Save changes' : 'Add reading'}
        </button>
        {isEditing && (
          <>
            <button type="button" className="button-plain" onClick={onCancel} disabled={isSaving}>
              Cancel
            </button>
            <button
              type="button"
              className="button-plain button-danger"
              onClick={handleDelete}
              disabled={isSaving}
            >
              Delete
            </button>
          </>
        )}
      </div>
    </form>
  );
}
