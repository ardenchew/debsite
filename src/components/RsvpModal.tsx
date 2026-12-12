import { useCallback, useEffect, useRef, useState } from 'react';
import Rsvp from '../pages/Rsvp';
import { prefersReducedMotion } from '../utils/motion';
import { FrameCorner, FrameCrest } from './FrameOrnaments';

/** How long the card takes to fade away before the route changes (matches .rsvp-dialog--closing). */
const CLOSE_MS = 220;

/**
 * The RSVP reply card in a modal dialog over the page: a lighter version of the sign-in card's
 * frame (notched corners, a brass double rule, crests above and below on larger screens), over a
 * soft, blurred backdrop. A native modal <dialog> keeps focus inside it (the rest of the page is
 * inert) and turns Esc into a "cancel"; closing fades the card out, then returns focus to whatever
 * opened it. `onClose` changes the route, which unmounts this. Nothing closes it mid-save.
 */
export function RsvpModal({ onClose }: { onClose: () => void }) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [closing, setClosing] = useState(false);
  const busyRef = useRef(false);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    const opener = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    if (!dialog.open) dialog.showModal();
    // Start on the card's title (it takes focus without a ring) rather than the close button.
    dialog.querySelector<HTMLElement>('#rsvp-title')?.focus({ preventScroll: true });
    return () => {
      if (dialog.open) dialog.close();
      if (opener?.isConnected) opener.focus({ preventScroll: true });
    };
  }, []);

  const requestClose = useCallback(() => {
    if (busyRef.current) return;
    if (prefersReducedMotion()) onClose();
    else setClosing(true);
  }, [onClose]);

  useEffect(() => {
    if (!closing) return;
    const timer = window.setTimeout(onClose, CLOSE_MS);
    return () => window.clearTimeout(timer);
  }, [closing, onClose]);

  const setBusy = useCallback((busy: boolean) => {
    busyRef.current = busy;
  }, []);

  return (
    <dialog
      ref={dialogRef}
      className={`rsvp-dialog${closing ? ' rsvp-dialog--closing' : ''}`}
      aria-labelledby="rsvp-title"
      onCancel={(e) => {
        e.preventDefault();
        requestClose();
      }}
      // The dialog's own box is transparent around the card, so a click whose target is the
      // dialog itself landed outside the card.
      onClick={(e) => {
        if (e.target === e.currentTarget) requestClose();
      }}
    >
      <div className="rsvp-frame">
        <FrameCrest className="rsvp-crest rsvp-crest--top" emblem="rings" />
        <div className="rsvp-card">
          <FrameCorner className="rsvp-corner rsvp-corner--tl" />
          <FrameCorner className="rsvp-corner rsvp-corner--tr" />
          <FrameCorner className="rsvp-corner rsvp-corner--bl" />
          <FrameCorner className="rsvp-corner rsvp-corner--br" />
          <button type="button" className="rsvp-card__close" onClick={requestClose} aria-label="Close RSVP">
            <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
              <path d="M6 6 L18 18 M18 6 L6 18" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
            </svg>
          </button>
          <div className="rsvp-card__scroll">
            <Rsvp onClose={requestClose} onBusyChange={setBusy} />
          </div>
        </div>
        <FrameCrest className="rsvp-crest rsvp-crest--bottom" emblem="tennis-ball" flip />
      </div>
    </dialog>
  );
}
