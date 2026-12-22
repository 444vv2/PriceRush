import { formatDateTime } from '../utils/format-date';

export interface DiscountMessageData {
  productName: string;
  storeName: string;
  newPrice: string | number;
  oldPrice?: string | number | null;
  discountPercent?: string | number | null;
  detectedAt?: string | Date;
  validUntil?: string | Date | null;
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
    priceLine = `<s>${formattedOldPrice} грн</s> ➔ <b>🔥 ${formattedNewPrice} грн</b>${discountBadge}`;
  }

  const detectedDateIso =
    data.detectedAt instanceof Date
      ? data.detectedAt.toISOString()
      : typeof data.detectedAt === 'string'
        ? data.detectedAt
        : new Date().toISOString();
  const formattedDetectedAt = formatDateTime(detectedDateIso, 'Europe/Kyiv');

  // До якого часу діє
  let formattedValidUntil = 'до закінчення акційного періоду';
  if (data.validUntil) {
    const validUntilIso =
      data.validUntil instanceof Date
        ? data.validUntil.toISOString()
        : String(data.validUntil);
    formattedValidUntil = formatDateTime(validUntilIso, 'Europe/Kyiv');
  }

  const lines = [
    '🔥 <b>Знижка на обраний товар!</b>',
    '',
    `🛒 <b>Товар:</b> ${safeTitle}`,
    `🏬 <b>Мережа:</b> ${safeStore}`,
    '',
    `💰 <b>Ціна:</b> ${priceLine}`,
    '',
    `⏱ <b>Зафіксовано:</b> ${formattedDetectedAt}`,
    `⏳ <b>Дійсна до:</b> ${formattedValidUntil}`,
  ];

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
