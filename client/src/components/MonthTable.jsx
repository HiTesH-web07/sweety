import { SLOTS } from '../../../shared/readings.js';
import { formatDay } from '../dates.js';
import { getStatus } from '../glucose.js';

/** One row per day that has readings, and one column per slot. */
export default function MonthTable({ readings }) {
  const byDay = Map.groupBy(readings, (reading) => reading.date);

  return (
    <table className="month-table">
      <thead>
        <tr>
          <th scope="col">Date</th>
          {SLOTS.map(({ id, label }) => (
            <th key={id} scope="col">
              {label}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {[...byDay].map(([day, dayReadings]) => (
          <tr key={day}>
            <th scope="row">{formatDay(day)}</th>
            {SLOTS.map(({ id }) => {
              const reading = dayReadings.find(({ slot }) => slot === id);
              if (!reading) return <td key={id}>–</td>;
              const status = getStatus(reading.value);
              return (
                <td key={id}>
                  <span className={`badge status-${status.id}`} title={status.label}>
                    {reading.value}
                  </span>
                </td>
              );
            })}
          </tr>
        ))}
      </tbody>
    </table>
  );
}
