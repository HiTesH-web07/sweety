import { Plus } from 'lucide-react';
import { getSlotLabel } from '../../../shared/readings.js';
import { useReadingActions } from '../ReadingActions.jsx';
import RangeScale from './RangeScale.jsx';
import ReadingButtons from './ReadingButtons.jsx';
import SlotIcon from './SlotIcon.jsx';
import StatusBadge from './StatusBadge.jsx';

/** One of the 4 slots of a day. Without a reading, the whole card is a button to add one. */
export default function SlotCard({ date, slot, reading }) {
  const { openForm } = useReadingActions();
  const label = (
    <span className="slot-label">
      <SlotIcon slot={slot} />
      {getSlotLabel(slot)}
    </span>
  );

  if (!reading) {
    return (
      <button
        type="button"
        className="slot-card slot-card-empty"
        onClick={() => openForm({ date, slot })}
      >
        {label}
        <span className="slot-add">
          <Plus size={18} aria-hidden="true" />
          Log reading
        </span>
      </button>
    );
  }

  return (
    <article className="card slot-card">
      <header>
        {label}
        <ReadingButtons reading={reading} />
      </header>
      <p className="slot-value">
        {reading.value} <small>mg/dl</small>
      </p>
      <StatusBadge value={reading.value} />
      <RangeScale value={reading.value} />
    </article>
  );
}
