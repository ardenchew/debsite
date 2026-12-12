/**
 * When the wedding starts, with its UTC offset (Newport is on EDT, -04:00, in October): the
 * ceremony, Saturday, October 9, 2027 at 5 PM. The hero's countdown runs to this moment.
 */
export const WEDDING_DATE = new Date('2027-10-09T17:00:00-04:00');

/**
 * PLACEHOLDER: the RSVP deadline isn't decided yet. The reply card shows it as "Kindly reply by
 * August 15, 2027" (a date in Newport). Set the real date here, or null to leave the line off.
 */
export const RSVP_REPLY_BY: Date | null = new Date('2027-08-15T12:00:00-04:00');
