import { createContext, useCallback, useContext, useMemo, useState } from 'react';
import { getSlotLabel } from '../../shared/readings.js';
import DeleteReading from './components/DeleteReading.jsx';
import Modal from './components/Modal.jsx';
import ReadingForm from './components/ReadingForm.jsx';
import Toast from './components/Toast.jsx';
import { formatRelativeDate } from './dates.js';

const ReadingActionsContext = createContext(null);

/**
 * Lets any page open the Add, Edit or Delete modal.
 * `changeCount` goes up after every change, which tells the pages to load again.
 */
export const useReadingActions = () => useContext(ReadingActionsContext);

const describe = ({ slot, date }) => `${getSlotLabel(slot)}, ${formatRelativeDate(date)}`;

export function ReadingActionsProvider({ children }) {
  const [modal, setModal] = useState(null); // { type: 'save' or 'delete', reading }
  const [changeCount, setChangeCount] = useState(0);
  const [toast, setToast] = useState(null);

  /** Opens the form. `reading` has an id to edit one; without it, it sets the first values. */
  const openForm = useCallback((reading) => setModal({ type: 'save', reading }), []);
  const openDelete = useCallback((reading) => setModal({ type: 'delete', reading }), []);
  const closeModal = () => setModal(null);

  function finish(text) {
    closeModal();
    setToast(text);
    setChangeCount((count) => count + 1);
  }

  const actions = useMemo(
    () => ({ openForm, openDelete, changeCount }),
    [openForm, openDelete, changeCount],
  );
  const isEditing = Boolean(modal?.reading.id);

  return (
    <ReadingActionsContext value={actions}>
      {children}
      {modal?.type === 'save' && (
        <Modal title={isEditing ? 'Edit reading' : 'Add reading'} onClose={closeModal}>
          <ReadingForm
            initial={modal.reading}
            onSaved={(saved) =>
              finish(`${isEditing ? 'Reading updated' : 'Reading added'}: ${describe(saved)}`)
            }
            onCancel={closeModal}
          />
        </Modal>
      )}
      {modal?.type === 'delete' && (
        <Modal title="Delete this reading?" onClose={closeModal}>
          <DeleteReading
            reading={modal.reading}
            onDeleted={() => finish(`Reading deleted: ${describe(modal.reading)}`)}
            onCancel={closeModal}
          />
        </Modal>
      )}
      <div className="toast-area" role="status">
        {toast && <Toast key={changeCount} text={toast} onDone={() => setToast(null)} />}
      </div>
    </ReadingActionsContext>
  );
}
