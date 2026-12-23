const UNDATED_OFFER_DAYS = 7;
const DAY_MS = 24 * 60 * 60 * 1000;

/** False for a promo that is over, or one without an end date not seen lately. */
export function isCurrentOffer(
  offer: { validUntil: string | null; collectedAt: Date },
  now = new Date(),
): boolean {
  if (offer.validUntil) {
    // sv-SE formats a date as YYYY-MM-DD, the same way validUntil is stored.
    const today = now.toLocaleDateString('sv-SE', { timeZone: 'Europe/Kyiv' });
    return offer.validUntil >= today;
  }
  return (
    now.getTime() - offer.collectedAt.getTime() < UNDATED_OFFER_DAYS * DAY_MS
  );
}
