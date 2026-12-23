const DAY_MS = 24 * 60 * 60 * 1000;

const priceFormat = new Intl.NumberFormat("uk-UA", {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});
const countFormat = new Intl.NumberFormat("uk-UA");

/** "1510.92" -> "1 510,92" */
export const formatPrice = (price: string | number) =>
  priceFormat.format(Number(price));

export const formatCount = (count: number) => countFormat.format(count);

const pluralRules = new Intl.PluralRules("uk");

/** plural(5, ["акція", "акції", "акцій"]) -> "акцій" */
export function plural(count: number, [one, few, many]: [string, string, string]) {
  const rule = pluralRules.select(count);
  return rule === "one" ? one : rule === "few" ? few : many;
}

/** Local date as YYYY-MM-DD, the form the API uses for the last day of a promo. */
export const toIsoDay = (date: Date) => date.toLocaleDateString("sv-SE");

// Without a time the string would be read as UTC midnight, the day before in the Americas.
export const parseIsoDay = (isoDay: string) => new Date(`${isoDay}T00:00:00`);

/** Whole days from today to the given day: 0 is today, negative is the past. */
export function daysUntil(isoDay: string) {
  const today = parseIsoDay(toIsoDay(new Date()));
  return Math.round((parseIsoDay(isoDay).getTime() - today.getTime()) / DAY_MS);
}

/** "2026-12-23" -> "23 грудня" */
export const formatDay = (isoDay: string) =>
  parseIsoDay(isoDay).toLocaleDateString("uk-UA", { day: "numeric", month: "long" });

/** "останній день", "ще 1 день", "ще 8 днів" */
export function formatDaysLeft(isoDay: string) {
  const days = daysUntil(isoDay);
  return days <= 0
    ? "останній день"
    : `ще ${days} ${plural(days, ["день", "дні", "днів"])}`;
}

interface Offer {
  price: string;
  oldPrice: string | null;
  discountPercent: string | null;
  bulkPrice?: string | null;
  bulkMinQuantity?: number | null;
}

/** Whole-percent discount of the promo price, the bulk one if there is one. Null without a discount. */
export function discountOf(offer: Offer) {
  if (!offer.bulkPrice && offer.discountPercent) {
    return Math.round(Number(offer.discountPercent));
  }
  const promo = Number(offer.bulkPrice ?? offer.price);
  const regular = Number(offer.oldPrice ?? offer.price);
  return promo < regular ? Math.round((1 - promo / regular) * 100) : null;
}

/** What one piece costs when this many are bought. */
export function unitPrice(offer: Offer, quantity: number) {
  const isBulk = offer.bulkPrice && offer.bulkMinQuantity && quantity >= offer.bulkMinQuantity;
  return Number(isBulk ? offer.bulkPrice : offer.price);
}
