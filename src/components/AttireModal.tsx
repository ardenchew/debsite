import { useEffect, useRef } from 'react';
import { ATTIRE_NOTE, attireGuidance } from '../config/attire';
import type { Event } from '../types';

/**
 * An event's attire in a small modal dialog: the dress code and what it means. Like the RSVP
 * modal, a native modal <dialog> keeps focus inside, Esc or a click on the backdrop closes it, and
 * focus goes back to the attire button that opened it.
 */
export function AttireModal({ event, onClose }: { event: Event & { attire: string }; onClose: () => void }) {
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

  const guidance = attireGuidance(event.attire);
  return (
    <dialog
      ref={dialogRef}
      className="modal modal--small"
      aria-labelledby="attire-title"
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="modal__panel">
        <div className="modal__header">
          <h2 id="attire-title">Attire</h2>
          <button type="button" className="modal__close" onClick={onClose} aria-label="Close attire">
            Close
          </button>
        </div>
        <p className="attire__event">{event.name}</p>
        <p className="attire__code">{event.attire}</p>
        {guidance && <p className="attire__guidance">{guidance}</p>}
        <p className="attire__note">{ATTIRE_NOTE}</p>
      </div>
    </dialog>
  );
}
