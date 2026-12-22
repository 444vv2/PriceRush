import { createHash } from 'crypto';
import {
  BlyzenkoPromoItem,
  BlyzenkoPromotionsPage,
  RawBlyzenkoProduct,
} from './blyzenko.types';

function makeExternalId(title: string, description: string): string {
  return createHash('sha1')
    .update(`${title}|${description}`)
    .digest('hex')
    .slice(0, 16);
}

function parsePrice(text: string | undefined): number | null {
  const value = parseFloat((text ?? '').replace(',', '.').trim());
  return isNaN(value) ? null : value;
}

function imageUrl(image: BlyzenkoPromoItem['image_product']): string | null {
  if (typeof image === 'string') return image || null;
  return (image && image.url) || null;
}

export class BlyzenkoParser {
  parse(page: BlyzenkoPromotionsPage): RawBlyzenkoProduct[] {
    const items = [
      ...(page.acf.sale || []),
      ...(page.acf.sale_suddenly || []),
    ];
    const byId = new Map<string, RawBlyzenkoProduct>();

    for (const item of items) {
      const title = (item.name_product ?? '').trim();
      const description = (item.producer ?? '').trim();
      const price = parsePrice(item.sale_price);
      if (!title || price === null) continue;

      const regular = parsePrice(item.product_price);
      const oldPrice = regular !== null && regular > price ? regular : null;
      const externalId = makeExternalId(title, description);

      byId.set(externalId, {
        externalId,
        title,
        description,
        price,
        oldPrice,
        discountPercent: oldPrice
          ? Math.round((1 - price / oldPrice) * 100)
          : null,
        imageUrl: imageUrl(item.image_product),
      });
    }

    return [...byId.values()];
  }
}
