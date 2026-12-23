/** Whole-percent drop from oldPrice to price, or null when there is no drop. */
export function discountPercent(
  price: string,
  oldPrice: string | undefined,
): string | null {
  const now = Number(price);
  const before = Number(oldPrice);
  return before > now && now > 0
    ? String(Math.round((1 - now / before) * 100))
    : null;
}
