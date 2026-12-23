import { formatDateTime } from '../utils/format-date';

export interface DiscountMessageData {
  productName: string;
  storeName: string;
  newPrice: string | number;
  oldPrice?: string | number | null;
  discountPercent?: string | number | null;
  /** Set when newPrice takes at least minQuantity pieces; one costs singlePrice. */
  bulk?: { minQuantity: number; singlePrice: string } | null;
  detectedAt?: string | Date;
  /** YYYY-MM-DD */
  validUntil?: string | null;
  sourceUrl?: string | null;
}

export function escapeHtml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function calculateDiscountPercent(
  newPrice: number,
  oldPrice: number,
): number | null {
  if (oldPrice <= 0 || newPrice >= oldPrice) {
    return null;
  }
  return Math.round(((oldPrice - newPrice) / oldPrice) * 100);
}

export function formatPrice(price: string | number): string {
  const num = typeof price === 'number' ? price : parseFloat(price);
  return isNaN(num) ? String(price) : num.toFixed(2);
}

/** "2027-01-05" -> "05.01.2027"; a plain date has no time or timezone to convert. */
export function formatDay(isoDate: string): string {
  return isoDate.split('-').reverse().join('.');
}

export function buildDiscountHtmlMessage(data: DiscountMessageData): string {
  const safeTitle = escapeHtml(data.productName.trim());
  const safeStore = escapeHtml(data.storeName.trim());

  const formattedNewPrice = formatPrice(data.newPrice);
  const newPriceNum =
    typeof data.newPrice === 'number'
      ? data.newPrice
      : parseFloat(data.newPrice);

  let priceLine = `<b>🔥 ${formattedNewPrice} грн</b>`;

  if (data.oldPrice != null) {
    const formattedOldPrice = formatPrice(data.oldPrice);
    const oldPriceNum =
      typeof data.oldPrice === 'number'
        ? data.oldPrice
        : parseFloat(String(data.oldPrice));

    let discountPct =
      data.discountPercent != null
        ? Math.round(Number(data.discountPercent))
        : null;
    if (discountPct == null && !isNaN(newPriceNum) && !isNaN(oldPriceNum)) {
      discountPct = calculateDiscountPercent(newPriceNum, oldPriceNum);
    }

    const discountBadge =
      discountPct != null ? ` <b>(-${discountPct}%)</b>` : '';
    priceLine = data.bulk
      ? `<b>🔥 ${formattedNewPrice} грн</b>${discountBadge}`
      : `<s>${formattedOldPrice} грн</s> ➔ <b>🔥 ${formattedNewPrice} грн</b>${discountBadge}`;
  }

  const detectedDateIso =
    data.detectedAt instanceof Date
      ? data.detectedAt.toISOString()
      : typeof data.detectedAt === 'string'
        ? data.detectedAt
        : new Date().toISOString();
  const formattedDetectedAt = formatDateTime(detectedDateIso, 'Europe/Kyiv');

  const lines = [
    data.oldPrice != null
      ? '🔥 <b>Знижка на ваш товар!</b>'
      : '🔥 <b>Ціна вже така, як ви хотіли!</b>',
    '',
    `🛒 <b>Товар:</b> ${safeTitle}`,
    `🏬 <b>Мережа:</b> ${safeStore}`,
    '',
    ...(data.bulk
      ? [
          `💰 <b>Ціна від ${data.bulk.minQuantity} шт:</b> ${priceLine}`,
          `За 1 шт: ${formatPrice(data.bulk.singlePrice)} грн`,
        ]
      : [`💰 <b>Ціна:</b> ${priceLine}`]),
    '',
    `⏱ <b>Зафіксовано:</b> ${formattedDetectedAt}`,
  ];

  if (data.validUntil) {
    lines.push(`⏳ <b>Акція діє до:</b> ${formatDay(data.validUntil)}`);
  }

  if (data.sourceUrl) {
    lines.push(
      '',
      `🔗 <a href="${escapeHtml(data.sourceUrl)}">Переглянути пропозицію</a>`,
    );
  }

  return lines.join('\n');
}

export class NotificationMessageBuilder {
  buildDiscount(data: DiscountMessageData): string {
    return buildDiscountHtmlMessage(data);
  }
}
