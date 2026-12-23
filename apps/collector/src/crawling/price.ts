// Whole part, either grouped by thousands ("1 299", "1.234.567") or plain, then decimals.
const PRICE = /(\d{1,3}(?:[\s.,]\d{3}(?!\d))+|\d+)(?:[.,](\d+))?/;

/**
 * The first price in a text from a retailer page, or null when there is none.
 * Handles "16.90", "16,90 грн", "1 299,00" (space or no-break space as the
 * thousands separator) and "1.234,50" / "1,234.50". Three digits after a
 * separator are thousands ("1.234"), because prices have at most two decimals.
 */
export function parsePrice(text: string | null | undefined): number | null {
  const match = text?.match(PRICE);
  if (!match) return null;
  return Number(`${match[1].replace(/\D/g, '')}.${match[2] ?? 0}`);
}
