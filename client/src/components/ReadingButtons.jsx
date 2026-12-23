import { Pencil, Trash2 } from 'lucide-react';
import { getSlotLabel } from '../../../shared/readings.js';
import { useReadingActions } from '../ReadingActions.jsx';
import { formatDate } from '../dates.js';

/** The Edit and Delete buttons of one reading. */
export default function ReadingButtons({ reading }) {
  const { openForm, openDelete } = useReadingActions();
  const name = `${getSlotLabel(reading.slot)}, ${formatDate(reading.date)}`;

  return (
    <span className="reading-buttons">
      <button
        type="button"
        className="icon-button"
        aria-label={`Edit ${name}`}
        onClick={() => openForm(reading)}
      >
        <Pencil size={16} aria-hidden="true" />
      </button>
      <button
        type="button"
        className="icon-button"
        aria-label={`Delete ${name}`}
        onClick={() => openDelete(reading)}
      >
        <Trash2 size={16} aria-hidden="true" />
      </button>
    </span>
  );
}
