import * as cheerio from 'cheerio';
import { RawRukavychkaProduct } from './rukavychka.types';
import { lastPageNumber } from '../../crawling/pagination';
import { parsePrice } from '../../crawling/price';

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

      // Sold by 0.1 kg: the price is per 100 g even when the title says "1 КГ".
      const step = Number(caption.find('.order_step').attr('value') ?? 1);
      const perKg = (value: number | null) =>
        value !== null && step > 0 && step < 1 && /1\s*кг/i.test(title)
          ? value / step
          : value;

      const price = perKg(
        parsePrice(caption.find('.fm-module-price-bottom > span').text().trim()),
      );

      const oldPriceRaw = caption
        .find('.fm-module-price-top > span')
        .text()
        .trim();
      const oldPriceParsed = oldPriceRaw ? perKg(parsePrice(oldPriceRaw)) : null;
      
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
