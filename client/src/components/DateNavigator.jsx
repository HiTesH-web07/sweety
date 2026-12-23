import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useState } from 'react';
import { addDays, isValidDate } from '../../../shared/dates.js';
import { getUserToday } from '../dates.js';

/** A date picker with arrows for the day before and after. It stops at today. */
export default function DateNavigator({ date, onChange }) {
  const today = getUserToday();
  // Text that is not a usable date yet, while the user is still typing one.
  const [draft, setDraft] = useState(null);

  function select(newDate) {
    setDraft(null);
    onChange(newDate);
  }

  function handleInput(event) {
    const text = event.target.value;
    if (isValidDate(text) && text <= today) select(text);
    else setDraft(text);
  }

  return (
    <div className="date-navigator">
      <button
        type="button"
        className="icon-button"
        aria-label="Previous day"
        onClick={() => select(addDays(date, -1))}
      >
        <ChevronLeft size={18} aria-hidden="true" />
      </button>
      <input
        type="date"
        aria-label="Selected date"
        max={today}
        value={draft ?? date}
        onChange={handleInput}
        onBlur={() => setDraft(null)}
      />
      <button
        type="button"
        className="icon-button"
        aria-label="Next day"
        disabled={date >= today}
        onClick={() => select(addDays(date, 1))}
      >
        <ChevronRight size={18} aria-hidden="true" />
      </button>
    </div>
  );
}
