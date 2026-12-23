// The part of the scale that is drawn. Rare values above it sit at the right end.
const LOWEST = 40;
const HIGHEST = 240;

const getPosition = (value) => Math.min((value - LOWEST) / (HIGHEST - LOWEST), 1);

/** A thin scale with the 4 status zones and a marker where the reading is. */
export default function RangeScale({ value }) {
  return (
    <span className="range-scale" aria-hidden="true">
      <i style={{ left: `${getPosition(value) * 100}%` }} />
    </span>
  );
}
