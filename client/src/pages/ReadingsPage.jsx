import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useCallback, useState } from 'react';
import { api } from '../api.js';
import EmptyState from '../components/EmptyState.jsx';
import Loading from '../components/Loading.jsx';
import ReadingList from '../components/ReadingList.jsx';
import { formatRelativeDate, getUserToday } from '../dates.js';
import { useRequest } from '../useRequest.js';

function Pagination({ page, totalPages, onChange }) {
  return (
    <nav className="pagination" aria-label="Pages">
      <button
        type="button"
        className="button-quiet"
        disabled={page <= 1}
        onClick={() => onChange(page - 1)}
      >
        <ChevronLeft size={18} aria-hidden="true" />
        Newer
      </button>
      <span>
        Page {page} of {totalPages}
      </span>
      <button
        type="button"
        className="button-quiet"
        disabled={page >= totalPages}
        onClick={() => onChange(page + 1)}
      >
        Older
        <ChevronRight size={18} aria-hidden="true" />
      </button>
    </nav>
  );
}

export default function ReadingsPage() {
  const [page, setPage] = useState(1);
  const { data, error } = useRequest(useCallback(() => api.getReadingsPage(page), [page]));

  // Deleting the only reading on the last page leaves that page empty, so go back one.
  if (data && page > 1 && page > data.totalPages) setPage(page - 1);

  return (
    <>
      <header className="page-header">
        <div>
          <h1>Readings</h1>
          <p>{data ? `${data.total} in total, newest first` : 'Newest first'}</p>
        </div>
      </header>

      {error && (
        <p className="alert" role="alert">
          {error}
        </p>
      )}
      {!data && !error && <Loading />}
      {data?.total === 0 && (
        <div className="card">
          <EmptyState text="You have no readings yet" date={getUserToday()} />
        </div>
      )}
      {data?.total > 0 && (
        <>
          <div className="card days">
            {[...Map.groupBy(data.readings, (reading) => reading.date)].map(([date, readings]) => (
              <section key={date}>
                <h2>{formatRelativeDate(date)}</h2>
                <ReadingList readings={readings} />
              </section>
            ))}
          </div>
          <Pagination page={page} totalPages={data.totalPages} onChange={setPage} />
        </>
      )}
    </>
  );
}
