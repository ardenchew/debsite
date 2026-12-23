/**
 * When the wedding starts, with its UTC offset (Newport is on EDT, -04:00, in October): the
 * ceremony, Saturday, October 9, 2027 at 5 PM. The hero's countdown runs to this moment.
 */
export const WEDDING_DATE = new Date('2027-10-09T17:00:00-04:00');

/**
 * The RSVP deadline, a date in Newport. The reply card shows it as "Kindly reply by August 15,
 * 2027"; null leaves the line off. The FAQ's answer names the date too, so change both together.
 */
export const RSVP_REPLY_BY: Date | null = new Date('2027-08-15T12:00:00-04:00');
