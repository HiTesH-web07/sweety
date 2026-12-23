import { useEffect, useState } from 'react';
import { isValidDate } from '../../../shared/dates.js';
import { getSlotLabel } from '../../../shared/readings.js';
import { useAuth } from '../AuthContext.jsx';
import { api } from '../api.js';
import Field from '../components/Field.jsx';
import LogbookTable from '../components/LogbookTable.jsx';
import ReadingsChart from '../components/ReadingsChart.jsx';
import { formatRange, getUserToday } from '../dates.js';

const REPORT_TYPES = [
  { id: 'daily', label: 'Daily' },
  { id: 'month-to-date', label: 'Month-to-date' },
  { id: 'monthly', label: 'Monthly' },
];

function Summary({ report }) {
  const figures = [
    { label: 'Average', value: report.average.toFixed(1), unit: 'mg/dl' },
    { label: 'Highest', value: report.highest, unit: 'mg/dl' },
    { label: 'Lowest', value: report.lowest, unit: 'mg/dl' },
    { label: 'Readings', value: report.count },
  ];
  return (
    <dl className="summary">
      {figures.map(({ label, value, unit }) => (
        <div key={label}>
          <dt>{label}</dt>
          <dd>
            {value} {unit && <small>{unit}</small>}
          </dd>
        </div>
      ))}
    </dl>
  );
}

function DailyReadings({ readings }) {
  return (
    <ul className="daily-list">
      {readings.map(({ id, slot, value }) => (
        <li key={id}>
          <i className={`pad slot-${slot}`} aria-hidden="true" />
          {getSlotLabel(slot)}
          <strong>
            {value} <small>mg/dl</small>
          </strong>
        </li>
      ))}
    </ul>
  );
}

function Report({ report }) {
  if (report.count === 0) {
    return (
      <p className="empty">
        No readings for {formatRange(report)}. Add one in the logbook and it will show up here.
      </p>
    );
  }

  const daysWithReadings = [...new Set(report.readings.map((reading) => reading.date))];
  return (
    <>
      <Summary report={report} />
      {report.type === 'daily' ? (
        <DailyReadings readings={report.readings} />
      ) : (
        <>
          <ReadingsChart report={report} />
          <LogbookTable days={daysWithReadings} readings={report.readings} />
        </>
      )}
    </>
  );
}

export default function ReportsPage() {
  const { handleError } = useAuth();
  const [type, setType] = useState('daily');
  const [date, setDate] = useState(getUserToday);
  const [report, setReport] = useState(null);
  const [error, setError] = useState('');
  const hasDate = isValidDate(date);

  useEffect(() => {
    if (!hasDate) return undefined;
    // If the user has picked something else by the time this report arrives, ignore it.
    let isCurrent = true;
    api
      .getReport(type, date)
      .then((loaded) => {
        if (!isCurrent) return;
        setReport(loaded);
        setError('');
      })
      .catch((loadError) => isCurrent && setError(handleError(loadError)));
    return () => {
      isCurrent = false;
    };
  }, [type, date, hasDate, handleError]);

  return (
    <>
      <h1>Reports</h1>
      <div className="report-controls">
        <Field
          label="Selected date"
          type="date"
          max={getUserToday()}
          value={date}
          error={hasDate ? undefined : 'Please choose a valid date.'}
          onChange={(event) => setDate(event.target.value)}
        />
        <div className="tabs" role="group" aria-label="Report">
          {REPORT_TYPES.map(({ id, label }) => (
            <button
              key={id}
              type="button"
              aria-pressed={type === id}
              onClick={() => setType(id)}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {error && (
        <p className="alert" role="alert">
          {error}
        </p>
      )}
      {!report && !error && <p className="loading">Loading…</p>}
      {report && !error && (
        <section className="card" aria-live="polite">
          <h2>{formatRange(report)}</h2>
          <Report report={report} />
        </section>
      )}
    </>
  );
}
