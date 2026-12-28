export const UNDATED_OFFER_DAYS = 7;
const DAY_MS = 24 * 60 * 60 * 1000;

/** Until then the promos of today are still on. */
export function secondsToKyivMidnight(now = new Date()): number {
  const [h, m, s] = now
    .toLocaleTimeString('sv-SE', { timeZone: 'Europe/Kyiv' })
    .split(':')
    .map(Number);
  return 24 * 60 * 60 - (h * 60 * 60 + m * 60 + s);
}

/** False for a promo that is over, or one without an end date not seen lately. */
export function isCurrentOffer(
  offer: {
    validUntil: string | null;
    collectedAt: Date;
    lastSeenAt: Date | null;
  },
  now = new Date(),
): boolean {
  if (offer.validUntil) {
    // sv-SE formats a date as YYYY-MM-DD, the same way validUntil is stored.
    const today = now.toLocaleDateString('sv-SE', { timeZone: 'Europe/Kyiv' });
    return offer.validUntil >= today;
  }
  const seenAt = offer.lastSeenAt ?? offer.collectedAt;
  return now.getTime() - seenAt.getTime() < UNDATED_OFFER_DAYS * DAY_MS;
}
