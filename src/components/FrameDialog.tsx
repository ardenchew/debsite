import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { prefersReducedMotion } from '../utils/motion';
import { FrameCorner, FrameCrest } from './FrameOrnaments';

/** How long the card takes to fade away before `onClose` runs (matches .rsvp-dialog--closing). */
const CLOSE_MS = 320;

interface FrameDialogProps {
  /** The id of the card's title, which names the dialog and takes focus when it opens. */
  titleId: string;
  /** A narrow sage card as tall as its contents, on phones too, where the full one fills the screen. */
  small?: boolean;
  /** Called once the card has faded out; unmount the dialog then. */
  onClose: () => void;
  /** While this returns false, nothing closes the card (a save is under way). */
  canClose?: () => boolean;
  /** The card's contents, given the function that fades the card out and closes it. */
  children: (requestClose: () => void) => ReactNode;
}

/**
 * A card in a modal dialog over the page, shared by the RSVP and attire pop-ups: a lighter version
 * of the sign-in card's frame (notched corners, a double rule, crests above and below) over a
 * darkened, slightly blurred page. A native modal <dialog> keeps focus inside it (the rest of the
 * page is inert) and turns Esc into a "cancel"; closing fades the card out, then returns focus to
 * whatever opened it.
 */
export function FrameDialog({ titleId, small = false, onClose, canClose, children }: FrameDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [closing, setClosing] = useState(false);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    const opener = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    if (!dialog.open) dialog.showModal();
    // Start on the card's title (it takes focus without a ring) rather than its first button.
    document.getElementById(titleId)?.focus({ preventScroll: true });
    return () => {
      if (dialog.open) dialog.close();
      if (opener?.isConnected) opener.focus({ preventScroll: true });
    };
  }, [titleId]);

  const requestClose = useCallback(() => {
    if (canClose && !canClose()) return;
    if (prefersReducedMotion()) onClose();
    else setClosing(true);
  }, [canClose, onClose]);

  useEffect(() => {
    if (!closing) return;
    const timer = window.setTimeout(onClose, CLOSE_MS);
    return () => window.clearTimeout(timer);
  }, [closing, onClose]);

  return (
    <dialog
      ref={dialogRef}
      className={['rsvp-dialog', small && 'rsvp-dialog--small', closing && 'rsvp-dialog--closing']
        .filter(Boolean)
        .join(' ')}
      aria-labelledby={titleId}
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
      <div className="rsvp-edge rsvp-edge--top" onClick={requestClose} />
      <div className="rsvp-edge rsvp-edge--bottom" onClick={requestClose} />
      <div className="rsvp-frame">
        {/* The card's linen paper, for the ornaments that cover its edges. */}
        <svg className="rsvp-linen" aria-hidden="true">
          <pattern id="rsvp-linen" width="200" height="200" patternUnits="userSpaceOnUse">
            <rect width="200" height="200" />
            <image href="/img/linen.png" width="200" height="200" />
          </pattern>
        </svg>
        <FrameCrest className="rsvp-crest rsvp-crest--top" emblem="rings" />
        <div className="rsvp-card">
          <FrameCorner className="rsvp-corner rsvp-corner--tl" />
          <FrameCorner className="rsvp-corner rsvp-corner--tr" />
          <FrameCorner className="rsvp-corner rsvp-corner--bl" />
          <FrameCorner className="rsvp-corner rsvp-corner--br" />
          <div className="rsvp-card__scroll">{children(requestClose)}</div>
        </div>
        <FrameCrest className="rsvp-crest rsvp-crest--bottom" emblem="tennis-ball" flip />
      </div>
    </dialog>
  );
}
