import { Droplet } from 'lucide-react';
import { useCallback, useState } from 'react';
import { MAX_READINGS_PER_DAY, SLOTS } from '../../../shared/readings.js';
import { api } from '../api.js';
import DateNavigator from '../components/DateNavigator.jsx';
import Loading from '../components/Loading.jsx';
import SlotCard from '../components/SlotCard.jsx';
import { formatLongDate, formatRelativeDate, getUserToday } from '../dates.js';
import { useRequest } from '../useRequest.js';

/** One droplet for each reading of the day, filled once it is logged. */
function Droplets({ count }) {
  return (
    <span className="droplets" aria-hidden="true">
      {SLOTS.map(({ id }, index) => (
        <Droplet key={id} size={16} fill={index < count ? 'currentColor' : 'none'} />
      ))}
    </span>
  );
}

function DayStats({ report }) {
  const logged = (
    <>
      {report.count}/{MAX_READINGS_PER_DAY} <Droplets count={report.count} />
    </>
  );
  const stats = [
    { label: 'Highest', value: report.highest ?? '–' },
    { label: 'Lowest', value: report.lowest ?? '–' },
    { label: 'Average', value: report.average?.toFixed(1) ?? '–' },
    { label: 'Readings logged', value: logged },
  ];
  return (
    <dl className="card stats">
      {stats.map(({ label, value }) => (
        <div key={label}>
          <dt>{label}</dt>
          <dd>{value}</dd>
        </div>
      ))}
    </dl>
  );
}

export default function DashboardPage() {
  const [date, setDate] = useState(getUserToday);
  const { data: report, error } = useRequest(
    useCallback(() => api.getReport('daily', date), [date]),
  );

  return (
    <>
      <header className="page-header">
        <div>
          <h1>{formatRelativeDate(date)}</h1>
          <p>{formatLongDate(date)}</p>
        </div>
        <DateNavigator date={date} onChange={setDate} />
      </header>

      {error && (
        <p className="alert" role="alert">
          {error}
        </p>
      )}
      {!report && !error && <Loading />}
      {report && (
        <>
          <div className="slot-grid">
            {SLOTS.map(({ id }) => (
              <SlotCard
                key={id}
                date={date}
                slot={id}
                reading={report.readings.find((reading) => reading.slot === id)}
              />
            ))}
          </div>
          <DayStats report={report} />
        </>
      )}
    </>
  );
}
