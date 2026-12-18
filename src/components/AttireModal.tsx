import { ATTIRE_NOTE, attireGuidance } from '../config/attire';
import type { Event } from '../types';
import { FrameDialog } from './FrameDialog';
import { FrameDivider } from './FrameOrnaments';

/**
 * An event's attire, the dress code and what it means, in the framed dialog over the page: the
 * RSVP card's blur and fade, in the sage and lettering of the Where to Stay room block.
 */
export function AttireModal({ event, onClose }: { event: Event & { attire: string }; onClose: () => void }) {
  const guidance = attireGuidance(event.attire);
  return (
    <FrameDialog titleId="attire-title" small onClose={onClose}>
      {(requestClose) => (
        <div className="attire">
          <h2 id="attire-title" className="attire__title" tabIndex={-1}>
            <span className="stay-block__kicker">{event.name} attire</span>{' '}
            <span className="stay-block__name">{event.attire}</span>
          </h2>
          <FrameDivider className="stay-block__divider" />
          {guidance && <p className="attire__guidance">{guidance}</p>}
          <p className="attire__note">{ATTIRE_NOTE}</p>
          <button type="button" className="reply-link" onClick={requestClose}>
            Close
          </button>
        </div>
      )}
    </FrameDialog>
  );
}
