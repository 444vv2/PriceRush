const FORGET_AFTER_MS = 3 * 24 * 60 * 60 * 1000;

/** The price is below the regular one the store itself states. */
export function isDiscounted(price: string, oldPrice?: string | null): boolean {
  return oldPrice != null && Number(oldPrice) > Number(price);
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
