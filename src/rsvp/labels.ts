import { rsvpStatus, type PartyMemberRsvp } from './shared';

/**
 * Human label for one guest's RSVP. A reply is all or nothing (one answer for every invited
 * event); "Mixed" only shows for an older reply that answered events differently.
 */
export function statusLabel(member: Pick<PartyMemberRsvp, 'events' | 'responses'>): string {
  const status = rsvpStatus(member);
  if (status === 'yes') return 'Accepts';
  if (status === 'no') return 'Declines';
  if (status === 'pending') return 'No response';
  return 'Mixed (older reply)';
}
