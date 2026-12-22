/**
 * Price text from a retailer page -> number, or null when it is not a price.
 * Handles "16.90", "16,90 грн", "1 299,00" (space or no-break space as the
 * thousands separator) and "1.234,50" / "1,234.50": the last "." or "," is
 * the decimal point, unless it is followed by exactly three digits and is
 * the only separator ("1.234"), because prices have at most two decimals.
 */
export function parsePrice(text: string | null | undefined): number | null {
  // Separators at the edges are punctuation, e.g. the dot in "34.90 грн.".
  const cleaned = (text ?? '').replace(/[^\d.,]/g, '').replace(/^[.,]+|[.,]+$/g, '');
  if (!/\d/.test(cleaned)) return null;

  const last = Math.max(cleaned.lastIndexOf('.'), cleaned.lastIndexOf(','));
  let normalized = cleaned;
  if (last !== -1) {
    const integer = cleaned.slice(0, last).replace(/[.,]/g, '');
    const decimals = cleaned.slice(last + 1);
    const onlySeparator = !/[.,]/.test(cleaned.slice(0, last));
    normalized =
      decimals.length === 3 && onlySeparator
        ? `${integer}${decimals}`
        : `${integer}.${decimals}`;
  }

  const value = Number(normalized);
  return Number.isFinite(value) ? value : null;
}
