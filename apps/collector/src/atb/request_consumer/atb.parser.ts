import * as cheerio from 'cheerio';
import { RawAtbProduct } from './atb.types';
import { lastPageNumber } from '../../crawling/pagination';
import { parsePrice } from '../../crawling/price';

export class AtbParser {
  parse(html: string): RawAtbProduct[] {
    const $ = cheerio.load(html);
    const products: RawAtbProduct[] = [];

    $('article.catalog-item').each((_, el) => {
      const item = $(el);

      const titleEl = item.find(
        '.catalog-item-title a, .catalog-item__title a',
      );
      const title = titleEl.text().trim();
      const relativeUrl = titleEl.attr('href') ?? '';
      const url = relativeUrl.startsWith('http')
        ? relativeUrl
        : `https://www.atbmarket.com${relativeUrl}`;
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

      const imageUrl = item.find('.catalog-item__img').attr('src');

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
        });
      }
    });

    return products;
  }

  parseLastPage(html: string): number {
    return lastPageNumber(html);
  }
}
