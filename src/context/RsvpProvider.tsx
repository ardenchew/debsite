import { useMemo, type ReactNode } from 'react';
import { usePartyRsvps } from '../hooks/usePartyRsvps';
import { RsvpContext, type RsvpContextType } from './RsvpContext';

/**
 * Loads the signed-in guest's party RSVPs once for the whole app, so every page that shows or
 * edits an RSVP shares one fetch. Any RSVP form or modal is page UI and lives outside this file.
 */
export function RsvpProvider({ children }: { children: ReactNode }) {
  const rsvps = usePartyRsvps();
  const myRsvp = rsvps.data?.party.find((member) => member.slug === rsvps.data?.self) ?? null;
  const value = useMemo<RsvpContextType>(() => ({ ...rsvps, myRsvp }), [rsvps, myRsvp]);
  return <RsvpContext.Provider value={value}>{children}</RsvpContext.Provider>;
}
