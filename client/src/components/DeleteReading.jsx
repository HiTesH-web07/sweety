import { useState } from 'react';
import { getSlotLabel } from '../../../shared/readings.js';
import { useAuth } from '../AuthContext.jsx';
import { api } from '../api.js';
import { formatRelativeDate } from '../dates.js';

/** Asks before deleting a reading. */
export default function DeleteReading({ reading, onDeleted, onCancel }) {
  const { handleError } = useAuth();
  const [error, setError] = useState('');
  const [isDeleting, setIsDeleting] = useState(false);

  async function handleDelete() {
    setIsDeleting(true);
    try {
      await api.deleteReading(reading.id);
      onDeleted();
    } catch (deleteError) {
      setError(handleError(deleteError));
      setIsDeleting(false);
    }
  }

  return (
    <div className="form">
      {error && (
        <p className="alert" role="alert">
          {error}
        </p>
      )}
      <p>
        <strong>{reading.value} mg/dl</strong>, {getSlotLabel(reading.slot)},{' '}
        {formatRelativeDate(reading.date)}. This cannot be undone.
      </p>
      <div className="modal-actions">
        <button type="button" className="button-quiet" data-autofocus="" onClick={onCancel}>
          Keep reading
        </button>
        <button
          type="button"
          className="button button-danger"
          onClick={handleDelete}
          disabled={isDeleting}
        >
          Delete
        </button>
      </div>
    </div>
  );
}
