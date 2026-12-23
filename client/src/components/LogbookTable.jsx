import { SLOTS } from '../../../shared/readings.js';
import { formatDate, formatDay, formatWeekday, getUserToday } from '../dates.js';

/**
 * One row per day and one column per slot, like a paper logbook.
 * With `onSelect` each cell is a button, and an empty cell can be clicked to add a reading.
 */
export default function LogbookTable({ days, readings, selected, onSelect }) {
  const today = getUserToday();
  const byCell = new Map(readings.map((reading) => [`${reading.date} ${reading.slot}`, reading]));

  return (
    <table className="logbook">
      <thead>
        <tr>
          <th scope="col">Date</th>
          {SLOTS.map(({ id, label }) => (
            <th key={id} scope="col">
              <i className={`pad slot-${id}`} aria-hidden="true" />
              {label}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {days.map((day) => (
          <tr key={day} className={day === today ? 'today' : undefined}>
            <th scope="row">
              {formatDay(day)}{' '}
              <span className="weekday">{day === today ? 'Today' : formatWeekday(day)}</span>
            </th>
            {SLOTS.map(({ id: slot, label }) => {
              const reading = byCell.get(`${day} ${slot}`);
              if (!onSelect) return <td key={slot}>{reading?.value ?? '–'}</td>;

              const isSelected = selected?.date === day && selected?.slot === slot;
              const name = `${label}, ${formatDate(day)}`;
              return (
                <td key={slot}>
                  <button
                    type="button"
                    className={reading ? `cell tint-${slot}` : 'cell cell-empty'}
                    aria-pressed={isSelected}
                    aria-label={reading ? `Edit ${reading.value} mg/dl, ${name}` : `Add ${name}`}
                    onClick={() => onSelect(reading ?? { date: day, slot })}
                  >
                    {reading?.value ?? '+'}
                  </button>
                </td>
              );
            })}
          </tr>
        ))}
      </tbody>
    </table>
  );
}
