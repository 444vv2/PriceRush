import * as cheerio from 'cheerio';
import { RawRukavychkaProduct } from './rukavychka.types';
import { lastPageNumber } from '../../crawling/pagination';

function parsePrice(text: string): number | null {
  const cleaned = text.replace(/[^\d,.]/g, '').replace(',', '.');
  const value = parseFloat(cleaned);
  return isNaN(value) ? null : value;
}

export class RukavychkaParser {
  parse(html: string): RawRukavychkaProduct[] {
    const $ = cheerio.load(html);
    const products: RawRukavychkaProduct[] = [];

    $('.fm-category-product-caption').each((_, el) => {
      const caption = $(el);
      const card = caption.parent();

      const titleEl = caption.find('.fm-module-title a');
      const title = titleEl.text().trim();
      const url = titleEl.attr('href') ?? '';

      const codeText = caption.find('.fm-category-product-model').text().trim();
      const externalId = codeText.match(/\d+/)?.[0] ?? '';

      const price = parsePrice(
        caption.find('.fm-module-price-bottom > span').text().trim(),
      );

      const oldPriceRaw = caption
        .find('.fm-module-price-top > span')
        .text()
        .trim();
      const oldPriceParsed = oldPriceRaw ? parsePrice(oldPriceRaw) : null;
      
      const oldPrice =
        oldPriceParsed !== null && oldPriceParsed !== price
          ? oldPriceParsed
          : null;

      const discountBadge = card
        .find('.fm-module-img .fm-module-stickers > div')
        .first()
        .text()
        .trim();
      const discountPercent = discountBadge
        ? parseInt(discountBadge.replace(/[^\d]/g, ''), 10) || null
        : null;

      if (title && externalId && price !== null) {
        products.push({
          externalId,
          title,
          price,
          oldPrice,
          discountPercent,
          url,
        });
      }
    });

    return products;
  }

  /** Highest page number in the pagination block; 1 when there is no pagination. */
  parseLastPage(html: string): number {
    return lastPageNumber(html);
  }
}
