import { useCallback, useState } from 'react';
import { api } from '../api.js';
import AverageChart from '../components/AverageChart.jsx';
import DateNavigator from '../components/DateNavigator.jsx';
import EmptyState from '../components/EmptyState.jsx';
import Loading from '../components/Loading.jsx';
import MonthTable from '../components/MonthTable.jsx';
import ReadingList from '../components/ReadingList.jsx';
import { formatRange, getUserToday } from '../dates.js';
import { useRequest } from '../useRequest.js';

const TITLES = { daily: 'Daily', 'month-to-date': 'Month-to-date', monthly: 'Monthly' };
const TYPES = Object.keys(TITLES);

/** The figures of one report. Selecting the card shows its details below. */
function ReportCard({ report, isSelected, onSelect }) {
  const figures = [
    { label: 'Highest', value: report.highest },
    { label: 'Lowest', value: report.lowest },
    { label: 'Readings', value: report.count },
  ];
  return (
    <button type="button" className="card report-card" aria-pressed={isSelected} onClick={onSelect}>
      <span className="report-title">{TITLES[report.type]}</span>
      <span className="report-range">{formatRange(report)}</span>
      {report.count === 0 ? (
        <span className="report-none">No readings</span>
      ) : (
        <>
          <span className="report-average">
            {report.average.toFixed(1)} <small>mg/dl average</small>
          </span>
          <span className="report-figures">
            {figures.map(({ label, value }) => (
              <span key={label}>
                {label} <strong>{value}</strong>
              </span>
            ))}
          </span>
        </>
      )}
    </button>
  );
}

function ReportDetails({ report }) {
  return (
    <section className="card report-details">
      <h2>
        {TITLES[report.type]}, {formatRange(report)}
      </h2>
      {report.count === 0 && <EmptyState text="No readings for this period yet" date={report.to} />}
      {report.count > 0 && report.type === 'daily' && <ReadingList readings={report.readings} />}
      {report.count > 0 && report.type !== 'daily' && (
        <>
          <AverageChart report={report} />
          <MonthTable readings={report.readings} />
        </>
      )}
    </section>
  );
}

export default function ReportsPage() {
  const [date, setDate] = useState(getUserToday);
  const [selectedType, setSelectedType] = useState('month-to-date');
  const { data: reports, error } = useRequest(
    useCallback(() => Promise.all(TYPES.map((type) => api.getReport(type, date))), [date]),
  );

  return (
    <>
      <header className="page-header">
        <div>
          <h1>Reports</h1>
          <p>For the selected date, its month so far and the month before</p>
        </div>
        <DateNavigator date={date} onChange={setDate} />
      </header>

      {error && (
        <p className="alert" role="alert">
          {error}
        </p>
      )}
      {!reports && !error && <Loading />}
      {reports && (
        <>
          <div className="report-grid">
            {reports.map((report) => (
              <ReportCard
                key={report.type}
                report={report}
                isSelected={report.type === selectedType}
                onSelect={() => setSelectedType(report.type)}
              />
            ))}
          </div>
          <ReportDetails report={reports.find((report) => report.type === selectedType)} />
        </>
      )}
    </>
  );
}
