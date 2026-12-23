import { X } from 'lucide-react';
import { useId, useLayoutEffect, useRef } from 'react';

/**
 * A centred window over the page. The browser's own <dialog> keeps the focus inside
 * and gives it back afterwards. Escape and a click outside close it.
 */
export default function Modal({ title, onClose, children }) {
  const ref = useRef(null);
  const titleId = useId();

  useLayoutEffect(() => {
    const dialog = ref.current;
    dialog.showModal();
    // The browser focuses the first control. A form can choose a better one.
    dialog.querySelector('[data-autofocus]')?.focus();
    return () => dialog.close();
  }, []);

  function handleCancel(event) {
    event.preventDefault();
    onClose();
  }

  // The content fills the dialog, so a press on the dialog itself is on the backdrop.
  function handleMouseDown(event) {
    if (event.target === ref.current) onClose();
  }

  return (
    <dialog
      ref={ref}
      className="modal"
      aria-labelledby={titleId}
      onCancel={handleCancel}
      onMouseDown={handleMouseDown}
    >
      <div className="modal-content">
        <header className="modal-header">
          <h2 id={titleId}>{title}</h2>
          <button type="button" className="icon-button" aria-label="Close" onClick={onClose}>
            <X size={18} aria-hidden="true" />
          </button>
        </header>
        {children}
      </div>
    </dialog>
  );
}
