import * as cheerio from 'cheerio';
import { RawAtbProduct } from './atb.types';
import { lastPageNumber } from '../../crawling/pagination';
import { parsePrice } from '../../crawling/price';
import { absoluteUrl } from '../../crawling/url';

const DAY_MS = 24 * 60 * 60 * 1000;
const pad = (n: number) => String(n).padStart(2, '0');

/**
 * "до 05.01" -> "2027-01-05" when today is 2026-12-22. The badge has no year,
 * so it gets the one that puts the date between a month ago and 11 months ahead.
 */
export function promoEndDate(text: string, today: Date): string | null {
  const match = text.match(/(\d{1,2})\.(\d{1,2})/);
  if (!match) return null;

  const day = Number(match[1]);
  const month = Number(match[2]);
  if (month < 1 || month > 12 || day < 1 || day > 31) return null;

  let year = today.getFullYear();
  const daysAhead = (new Date(year, month - 1, day).getTime() - today.getTime()) / DAY_MS;
  if (daysAhead < -31) year += 1;
  else if (daysAhead > 365 - 31) year -= 1;
  return `${year}-${pad(month)}-${pad(day)}`;
}

export class AtbParser {
  parse(html: string, today = new Date()): RawAtbProduct[] {
    const $ = cheerio.load(html);
    const products: RawAtbProduct[] = [];

    $('article.catalog-item').each((_, el) => {
      const item = $(el);

      const titleEl = item.find(
        '.catalog-item-title a, .catalog-item__title a',
      );
      const title = titleEl.text().trim();
      const relativeUrl = titleEl.attr('href') ?? '';
      const url = absoluteUrl(relativeUrl, 'https://www.atbmarket.com');
      const externalId =
        relativeUrl.split(/[?#]/)[0].split('/').filter(Boolean).pop() ?? '';

      const priceBox = item.find('.catalog-item__bottom > div');

      const price = parsePrice(
        priceBox.find('data.product-price__top > span').text(),
      );

      const oldPriceText = priceBox
        .find('data.product-price__bottom > span')
        .text()
        .trim();
      const oldPrice = oldPriceText ? parsePrice(oldPriceText) : null;

      // Badge text is like "-55% до 05.01"; only the percentage is the discount.
      const discountBadge = item
        .find('.catalog-item__photo .catalog-item__labels')
        .text();
      const discountMatch = discountBadge.match(/-\s*(\d+)\s*%/);
      const discountPercent = discountMatch ? Number(discountMatch[1]) : null;

      // Products without a photo point to a relative placeholder ("/image/none.webp").
      const imageSrc = item.find('.catalog-item__img').attr('src');
      const imageUrl = imageSrc?.startsWith('https://') ? imageSrc : undefined;
      const validUntil =
        promoEndDate(
          item.find('.catalog-item__labels .custom-product-label__date').first().text(),
          today,
        ) ?? undefined;

      // Without a product link there is no id or page; such cards are skipped.
      if (title && externalId && price !== null) {
        products.push({
          externalId,
          title,
          price,
          oldPrice,
          discountPercent,
          url,
          imageUrl,
          validUntil,
        });
      }
    });

    return products;
  }

  parseLastPage(html: string): number {
    return lastPageNumber(html);
  }
}
