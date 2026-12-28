const DAY_MS = 24 * 60 * 60 * 1000;
const FORGET_AFTER_MS = 3 * DAY_MS;

/** The price is below the regular one the store itself states. */
export function isDiscounted(price: string, oldPrice?: string | null): boolean {
  return oldPrice != null && Number(oldPrice) > Number(price);
}

/** The last day of the promo has passed in Kyiv. */
export function isOver(validUntil?: string | null, now = new Date()): boolean {
  if (!validUntil) return false;
  // sv-SE formats a date as YYYY-MM-DD, the same way validUntil is stored.
  const today = now.toLocaleDateString('sv-SE', { timeZone: 'Europe/Kyiv' });
  return validUntil < today;
}

/** Collected over a day ago: two newer collections should have come since. */
export function isOutdated(
  seenAt?: string,
  now = new Date(),
  maxDays = 1,
): boolean {
  return (
    seenAt !== undefined &&
    now.getTime() - Date.parse(seenAt) > maxDays * DAY_MS
  );
}

/**
 * Prices are collected every 12 hours, so the same promo arrives again and
 * again. It is news only when it is cheaper than the last message said, or
 * when it was gone for a few days and has come back.
 */
export function isNewOffer(
  price: string,
  last: { price: string | null; lastSeenAt: Date | null },
  now = new Date(),
): boolean {
  if (last.price === null || last.lastSeenAt === null) return true;
  if (Number(price) < Number(last.price)) return true;
  return now.getTime() - last.lastSeenAt.getTime() > FORGET_AFTER_MS;
}
