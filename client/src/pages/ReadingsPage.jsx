import { useEffect, useRef, useState } from 'react';
import { getMonthRange } from '../../../shared/dates.js';
import { getSlotLabel, SLOT_IDS } from '../../../shared/readings.js';
import { useAuth } from '../AuthContext.jsx';
import { api } from '../api.js';
import LogbookTable from '../components/LogbookTable.jsx';
import ReadingForm from '../components/ReadingForm.jsx';
import { formatDate, formatMonth, getUserToday, listDays, shiftMonth } from '../dates.js';

/** The days of a month to show, newest first. Days that have not come yet are left out. */
function getVisibleDays(month, today) {
  const { from, to } = getMonthRange(month);
  return listDays({ from, to: to < today ? to : today }).reverse();
}

export default function ReadingsPage() {
  const { handleError } = useAuth();
  const today = getUserToday();
  const [month, setMonth] = useState(today.slice(0, 7));
  const [readings, setReadings] = useState(null); // null while loading
  const [savedCount, setSavedCount] = useState(0); // goes up to load the readings again
  const [loadError, setLoadError] = useState('');
  const [message, setMessage] = useState('');
  // What the form starts with. `selected` is the chosen cell; without one it adds a new reading.
  const [selected, setSelected] = useState(null);
  const [formKey, setFormKey] = useState(0);
  const formRef = useRef(null);

  useEffect(() => {
    // If the user has moved to another month by the time this one arrives, ignore it.
    let isCurrent = true;
    api
      .getMonthReadings(month)
      .then((loaded) => {
        if (!isCurrent) return;
        setReadings(loaded);
        setLoadError('');
      })
      .catch((error) => isCurrent && setLoadError(handleError(error)));
    return () => {
      isCurrent = false;
    };
  }, [month, savedCount, handleError]);

  function showMonth(newMonth) {
    if (newMonth === month) return;
    setReadings(null);
    setMonth(newMonth);
  }

  /** After a change: reports it, empties the form and loads the readings again. */
  function finishChange(text) {
    setMessage(text);
    openForm(null);
    setSavedCount((count) => count + 1);
  }

  /** Starts the form again, for a chosen cell or (with null) for a new reading. */
  function openForm(cell) {
    setSelected(cell);
    setFormKey((key) => key + 1);
  }

  function handleSelect(cell) {
    setMessage('');
    openForm(cell);
    formRef.current.scrollIntoView({ block: 'nearest' });
  }

  function handleSaved({ date, slot, value }) {
    finishChange(`Saved ${value} mg/dl for ${getSlotLabel(slot)}, ${formatDate(date)}.`);
    showMonth(date.slice(0, 7));
  }

  function handleDeleted() {
    finishChange('Reading deleted.');
  }

  return (
    <>
      <h1>Logbook</h1>
      <div className="readings-layout">
        <div className="form-column" ref={formRef} onSubmit={() => setMessage('')}>
          <ReadingForm
            key={formKey}
            initial={selected ?? { date: today, slot: SLOT_IDS[0] }}
            autoFocus={selected !== null}
            onSaved={handleSaved}
            onDeleted={handleDeleted}
            onCancel={() => openForm(null)}
          />
          <p className="status-message" role="status">
            {message}
          </p>
        </div>

        <section className="card">
          <div className="month-nav">
            <button
              type="button"
              className="button-plain"
              aria-label="Previous month"
              onClick={() => showMonth(shiftMonth(month, -1))}
            >
              ←
            </button>
            <h2>{formatMonth(month)}</h2>
            <button
              type="button"
              className="button-plain"
              aria-label="Next month"
              disabled={month >= today.slice(0, 7)}
              onClick={() => showMonth(shiftMonth(month, 1))}
            >
              →
            </button>
          </div>
          {loadError && (
            <p className="alert" role="alert">
              {loadError}
            </p>
          )}
          {!readings && !loadError && <p className="loading">Loading…</p>}
          {readings && (
            <>
              <p className="hint">
                {readings.length === 0
                  ? 'No readings this month yet. Select a + to add one.'
                  : 'All values in mg/dl. Select a value to edit it, or a + to add one.'}
              </p>
              <LogbookTable
                days={getVisibleDays(month, today)}
                readings={readings}
                selected={selected}
                onSelect={handleSelect}
              />
            </>
          )}
        </section>
      </div>
    </>
  );
}
