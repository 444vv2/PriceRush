import * as cheerio from 'cheerio';
import { createHash } from 'crypto';
import { RawBlyzenkoProduct } from './blyzenko.types';

function makeExternalId(title: string, description: string): string {
  return createHash('sha1')
    .update(`${title}|${description}`)
    .digest('hex')
    .slice(0, 16);
}

function parsePrice(text: string): number | null {
  const value = parseFloat(text.replace(',', '.').trim());
  return isNaN(value) ? null : value;
}

export class BlyzenkoParser {
  parse(html: string): RawBlyzenkoProduct[] {
    const $ = cheerio.load(html);
    const products: RawBlyzenkoProduct[] = [];

    $('#sales li.sale-item').each((_, el) => {
      const item = $(el);

      const title = item.find('h3.title').text().trim();
      const description = item.find('p.text').text().trim();

      const price = parsePrice(item.find('.price-wrap .sale-price').text());
      const oldPriceText = item
        .find('.price-wrap .default-price')
        .text()
        .trim();
      const oldPrice = oldPriceText ? parsePrice(oldPriceText) : null;

      const discountBadge = item.find('.price-wrap .discount').text().trim(); // "-37%"
      const discountPercent = discountBadge
        ? parseInt(discountBadge.replace(/[^\d]/g, ''), 10) || null
        : null;

      const imageUrl = item.find('.image-wrap img').attr('src') ?? null;

      if (title && price !== null) {
        products.push({
          externalId: makeExternalId(title, description),
          title,
          description,
          price,
          oldPrice,
          discountPercent,
          imageUrl,
        });
      }
    });

    return products;
  }
}
