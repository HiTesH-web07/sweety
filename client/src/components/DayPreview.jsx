import { SLOTS } from '../../../shared/readings.js';

const EXAMPLE_VALUES = [97, 142, 158, 131]; // one per slot; their average is 132

// The drawing is 100 wide and 100 high. The top is 180 mg/dl and the bottom 80.
const getY = (value) => 180 - value;
const getX = (index) => 12.5 + index * 25;

// A smooth line through the 4 example values, dipping between meals.
const LINE = `M0 76 C5 76 7 83 12.5 83 C24 83 29 38 37.5 38 C43 38 44 66 50 66
  C56 66 57 22 62.5 22 C68 22 69 68 75 68 C81 68 82 49 87.5 49 C93 49 95 72 100 72`;

/** An example day that draws itself: the line first, each reading as it passes, then the average. */
export default function DayPreview() {
  return (
    <figure className="day">
      <div className="day-plot">
        <p className="day-average" style={{ top: `${getY(132)}%` }}>
          Average <strong>132</strong>
        </p>
        <svg
          className="day-line"
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <linearGradient id="day-colours">
            {SLOTS.map(({ id }, index) => (
              <stop key={id} offset={`${getX(index)}%`} stopColor={`var(--slot-${id})`} />
            ))}
          </linearGradient>
          <path d={LINE} />
        </svg>
        <ul>
          {SLOTS.map(({ id, label }, index) => (
            <li
              key={id}
              className="day-reading"
              style={{
                '--position': getX(index) / 100,
                top: `${getY(EXAMPLE_VALUES[index])}%`,
              }}
            >
              <strong>{EXAMPLE_VALUES[index]}</strong>
              <i className={`pad slot-${id}`} aria-hidden="true" />
              <span className="visually-hidden">{label}</span>
            </li>
          ))}
        </ul>
      </div>
      <div className="day-slots" aria-hidden="true">
        {SLOTS.map(({ id, label }) => (
          <span key={id}>{label}</span>
        ))}
      </div>
      <figcaption>An example day, in mg/dl</figcaption>
    </figure>
  );
}
