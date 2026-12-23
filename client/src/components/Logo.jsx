import { SLOT_IDS } from '../../../shared/readings.js';

/** A test strip with one pad for each of the day's 4 readings. */
export default function Logo() {
  return (
    <span className="logo">
      <span className="logo-strip" aria-hidden="true">
        {SLOT_IDS.map((slot) => (
          <i key={slot} className={`pad slot-${slot}`} />
        ))}
      </span>
      Sweety
    </span>
  );
}
