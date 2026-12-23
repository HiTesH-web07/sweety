import { getSlotLabel } from '../../../shared/readings.js';
import ReadingButtons from './ReadingButtons.jsx';
import SlotIcon from './SlotIcon.jsx';
import StatusBadge from './StatusBadge.jsx';

/** The readings of one day, one per row. */
export default function ReadingList({ readings }) {
  return (
    <ul className="reading-list">
      {readings.map((reading) => (
        <li key={reading.id}>
          <SlotIcon slot={reading.slot} />
          <span className="reading-label">{getSlotLabel(reading.slot)}</span>
          <span className="reading-value">
            {reading.value} <small>mg/dl</small>
          </span>
          <StatusBadge value={reading.value} />
          <ReadingButtons reading={reading} />
        </li>
      ))}
    </ul>
  );
}
