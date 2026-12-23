import { useState } from 'react';
import { validateReading } from '../../../shared/readings.js';
import { useAuth } from '../AuthContext.jsx';
import { api } from '../api.js';
import { getUserToday } from '../dates.js';
import Field from './Field.jsx';
import SlotPicker from './SlotPicker.jsx';

/** Adds a reading, or edits one when `initial` has an id. */
export default function ReadingForm({ initial, onSaved, onCancel }) {
  const { handleError } = useAuth();
  const [date, setDate] = useState(initial.date);
  const [slot, setSlot] = useState(initial.slot ?? '');
  const [value, setValue] = useState(String(initial.value ?? ''));
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  // After any change the old messages may no longer be true, so clear them.
  const updateWith = (setField) => (event) => {
    setField(event.target.value);
    setErrors({});
    setFormError('');
  };

  async function handleSubmit(event) {
    event.preventDefault();
    const text = value.trim();
    const reading = { date, slot, value: text === '' ? null : Number(text) };
    const problems = validateReading(reading, getUserToday());
    setErrors(problems);
    setFormError('');
    if (Object.keys(problems).length > 0) return;

    setIsSaving(true);
    try {
      const saved = initial.id
        ? await api.updateReading(initial.id, reading)
        : await api.addReading(reading);
      onSaved(saved);
    } catch (error) {
      const message = handleError(error);
      setErrors(error.fields);
      if (Object.keys(error.fields).length === 0) setFormError(message);
      setIsSaving(false);
    }
  }

  return (
    <form className="form" onSubmit={handleSubmit} noValidate>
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
      <SlotPicker value={slot} error={errors.slot} onChange={updateWith(setSlot)} />
      <Field
        label="Glucose (mg/dl)"
        className="value-input"
        inputMode="numeric"
        autoComplete="off"
        data-autofocus={initial.slot ? '' : undefined}
        value={value}
        error={errors.value}
        onChange={updateWith(setValue)}
      />
      <div className="modal-actions">
        <button type="button" className="button-quiet" onClick={onCancel}>
          Cancel
        </button>
        <button type="submit" className="button" disabled={isSaving}>
          {initial.id ? 'Save changes' : 'Add reading'}
        </button>
      </div>
    </form>
  );
}
