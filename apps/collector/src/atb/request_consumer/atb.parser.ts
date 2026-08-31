import * as cheerio from 'cheerio';
import { RawAtbProduct } from './atb.types';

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
      const externalId = relativeUrl.split('/').filter(Boolean).pop() ?? '';

      const priceBox = item.find('.catalog-item__bottom > div');

      const price = parseFloat(
        priceBox
          .find('data.product-price__top > span')
          .text()
          .trim()
          .replace(',', '.')
      );

      const oldPriceText = priceBox
        .find('data.product-price__bottom > span')
        .text()
        .trim();
      const oldPrice = oldPriceText
        ? parseFloat(oldPriceText.replace(',', '.'))
        : null;

      const discountBadge = item
        .find('.catalog-item__photo .catalog-item__labels span')
        .text()
        .trim();
      const discountPercent = discountBadge
        ? parseInt(discountBadge.replace(/[^\d]/g, ''), 10) || null
        : null;

      const imageUrl = item.find('.catalog-item__img').attr('src') ?? '';

      if (title && !isNaN(price)) {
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
}
