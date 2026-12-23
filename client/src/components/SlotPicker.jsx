import { useId } from 'react';
import { SLOTS } from '../../../shared/readings.js';

/** The 4 time slots as radio buttons, so choosing one takes a single tap. */
export default function SlotPicker({ value, error, onChange }) {
  const id = useId();
  const errorId = `${id}-error`;

  return (
    <fieldset className="field slot-picker" aria-describedby={error ? errorId : undefined}>
      <legend>Time slot</legend>
      <div className="slot-options">
        {SLOTS.map((slot) => (
          <label key={slot.id} className="slot-option">
            <input
              type="radio"
              name={id}
              value={slot.id}
              checked={value === slot.id}
              onChange={onChange}
            />
            <i className={`pad slot-${slot.id}`} aria-hidden="true" />
            {slot.label}
          </label>
        ))}
      </div>
      {error && (
        <p id={errorId} className="field-error">
          {error}
        </p>
      )}
    </fieldset>
  );
}
