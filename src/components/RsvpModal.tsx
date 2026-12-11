import { useEffect, useRef } from 'react';
import Rsvp from '../pages/Rsvp';

/**
 * The RSVP form in a modal dialog over the page. A native modal <dialog> keeps focus inside it
 * (the rest of the page is inert) and turns Esc into a "cancel"; closing returns focus to whatever
 * opened it. `onClose` changes the route, which unmounts this.
 */
export function RsvpModal({ onClose }: { onClose: () => void }) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    const opener = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    if (!dialog.open) dialog.showModal();
    return () => {
      if (dialog.open) dialog.close();
      if (opener?.isConnected) opener.focus({ preventScroll: true });
    };
  }, []);

  return (
    <dialog
      ref={dialogRef}
      className="modal"
      aria-labelledby="rsvp-title"
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      // The dialog box is exactly the panel, so a click whose target is the dialog itself landed
      // on the backdrop around it.
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="modal__panel">
        <div className="modal__header">
          <h2 id="rsvp-title">RSVP</h2>
          <button type="button" className="modal__close" onClick={onClose} aria-label="Close RSVP">
            Close
          </button>
        </div>
        <Rsvp />
      </div>
    </dialog>
  );
}
