import { useEffect, useId, useRef, type ReactNode } from 'react';

/**
 * The frame both admin dialogs share: a native modal <dialog>, so focus stays inside it (the page
 * behind is inert) and Esc closes it; a click on the backdrop closes it too. Closing hands focus
 * back to whatever opened it. Focus starts on the field marked `data-autofocus`. While `busy`, it
 * can't be closed.
 */
export function AdminDialog({
  title,
  busy,
  onClose,
  children,
}: {
  title: string;
  busy: boolean;
  onClose: () => void;
  children: ReactNode;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    const opener = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    if (!dialog.open) dialog.showModal();
    // showModal focuses the first control (Close); start on the form's first field instead.
    dialog.querySelector<HTMLElement>('[data-autofocus]')?.focus();
    return () => {
      if (dialog.open) dialog.close();
      if (opener?.isConnected) opener.focus({ preventScroll: true });
    };
  }, []);

  const close = () => {
    if (!busy) onClose();
  };

  return (
    <dialog
      ref={dialogRef}
      className="modal admin-dialog"
      aria-labelledby={titleId}
      onCancel={(e) => {
        e.preventDefault();
        close();
      }}
      // The dialog box is exactly the panel, so a click on the dialog itself hit the backdrop.
      onClick={(e) => {
        if (e.target === e.currentTarget) close();
      }}
    >
      <div className="modal__panel">
        <div className="modal__header">
          <h2 id={titleId}>{title}</h2>
          <button type="button" className="modal__close" onClick={close} disabled={busy} aria-label="Close">
            Close
          </button>
        </div>
        {children}
      </div>
    </dialog>
  );
}
