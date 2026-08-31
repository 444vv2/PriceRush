import * as cheerio from 'cheerio';
import { RawSilpoProduct } from './silpo.types';

function parsePrice(text: string): number | null {
  const cleaned = text.replace(/[^\d,.]/g, '').replace(',', '.');
  const value = parseFloat(cleaned);
  return isNaN(value) ? null : value;
}

function extractExternalId(href: string): string {
  const match = href.match(/-(\d+)$/);
  return match ? match[1] : '';
}

export class SilpoParser {
  parse(html: string): RawSilpoProduct[] {
    const $ = cheerio.load(html);
    const products: RawSilpoProduct[] = [];

    $('article.product-card').each((_, el) => {
      const card = $(el);

      const linkEl = card.find('a.product-card__link[href]').first();
      const href = linkEl.attr('href') ?? '';
      const externalId = extractExternalId(href);
      const url = href.startsWith('http') ? href : `https://silpo.ua${href}`;

      const title = card.find('.product-card__title').text().trim();
      const price = parsePrice(
        card.find('.product-card-price__displayPrice').text(),
      );

      const oldPriceText = card
        .find('.product-card-price__displayOldPrice')
        .text()
        .trim();
      const oldPrice = oldPriceText ? parsePrice(oldPriceText) : null;

      const discountText = card.find('.product-card-price__sale').text().trim();
      const discountPercent = discountText
        ? parseInt(discountText.replace(/[^\d]/g, ''), 10) || null
        : null;

      const weight =
        card
          .find('.ft-typo-14-semibold span, .ft-typo-16-semibold span')
          .first()
          .text()
          .trim() || null;

      const imageUrl =
        card.find('img.product-card__product-img').attr('src') ?? null;

      if (title && externalId && price !== null) {
        products.push({
          externalId,
          title,
          weight,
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
