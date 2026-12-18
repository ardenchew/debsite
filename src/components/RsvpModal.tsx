import { useCallback, useRef } from 'react';
import Rsvp from '../pages/Rsvp';
import { FrameDialog } from './FrameDialog';

/**
 * The RSVP reply card, in the framed dialog over the page. Each step has its own Close link (there
 * is no corner ×). `onClose` changes the route, which unmounts this. Nothing closes it mid-save.
 */
export function RsvpModal({ onClose }: { onClose: () => void }) {
  const busyRef = useRef(false);
  const setBusy = useCallback((busy: boolean) => {
    busyRef.current = busy;
  }, []);
  const canClose = useCallback(() => !busyRef.current, []);

  return (
    <FrameDialog titleId="rsvp-title" onClose={onClose} canClose={canClose}>
      {(requestClose) => <Rsvp onClose={requestClose} onBusyChange={setBusy} />}
    </FrameDialog>
  );
}
