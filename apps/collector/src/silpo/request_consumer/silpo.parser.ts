import * as cheerio from 'cheerio';
import { RawSilpoProduct } from './silpo.types';
import { parsePrice } from '../../crawling/price';
import { absoluteUrl } from '../../crawling/url';

/** "/product/name-739881", also with a trailing slash, query or hash -> "739881". */
function extractExternalId(href: string): string {
  const path = href.split(/[?#]/)[0].replace(/\/+$/, '');
  return path.match(/-(\d+)$/)?.[1] ?? '';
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
      const url = absoluteUrl(href, 'https://silpo.ua');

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
