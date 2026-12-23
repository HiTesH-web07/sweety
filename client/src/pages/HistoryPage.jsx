import { useEffect, useState } from 'react';
import { getSlotLabel } from '../../../shared/readings.js';
import { useAuth } from '../AuthContext.jsx';
import { api } from '../api.js';
import { formatDate } from '../dates.js';

export default function HistoryPage() {
  const { handleError } = useAuth();
  const [page, setPage] = useState(1);
  const [result, setResult] = useState(null); // null while the first page loads
  const [error, setError] = useState('');

  useEffect(() => {
    // If the user has moved to another page by the time this one arrives, ignore it.
    let isCurrent = true;
    api
      .getReadingsPage(page)
      .then((loaded) => {
        if (!isCurrent) return;
        setResult(loaded);
        setError('');
      })
      .catch((loadError) => isCurrent && setError(handleError(loadError)));
    return () => {
      isCurrent = false;
    };
  }, [page, handleError]);

  return (
    <>
      <h1>History</h1>
      {error && (
        <p className="alert" role="alert">
          {error}
        </p>
      )}
      {!result && !error && <p className="loading">Loading…</p>}
      {result?.total === 0 && (
        <p className="card empty">No readings yet. Add your first one in the logbook.</p>
      )}
      {result?.total > 0 && (
        <section className="card">
          <h2>All readings ({result.total})</h2>
          <table className="history">
            <thead>
              <tr>
                <th scope="col">Date</th>
                <th scope="col">Time slot</th>
                <th scope="col">mg/dl</th>
              </tr>
            </thead>
            <tbody>
              {result.readings.map(({ id, date, slot, value }) => (
                <tr key={id}>
                  <td>{formatDate(date)}</td>
                  <td>
                    <i className={`pad slot-${slot}`} aria-hidden="true" />
                    {getSlotLabel(slot)}
                  </td>
                  <td>
                    <strong>{value}</strong>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <nav className="pagination" aria-label="Pages">
            <button
              type="button"
              className="button-plain"
              disabled={page <= 1}
              onClick={() => setPage(page - 1)}
            >
              ← Newer
            </button>
            <span>
              Page {result.page} of {result.totalPages}
            </span>
            <button
              type="button"
              className="button-plain"
              disabled={page >= result.totalPages}
              onClick={() => setPage(page + 1)}
            >
              Older →
            </button>
          </nav>
        </section>
      )}
    </>
  );
}
