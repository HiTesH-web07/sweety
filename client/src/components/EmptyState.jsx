import { Droplet, Plus } from 'lucide-react';
import { useReadingActions } from '../ReadingActions.jsx';

/** Shown instead of an empty box. The button adds a reading for `date`. */
export default function EmptyState({ text, date }) {
  const { openForm } = useReadingActions();

  return (
    <div className="empty">
      <Droplet size={28} aria-hidden="true" />
      <p>{text}</p>
      <button type="button" className="button-quiet" onClick={() => openForm({ date })}>
        <Plus size={18} aria-hidden="true" />
        Add a reading
      </button>
    </div>
  );
}
