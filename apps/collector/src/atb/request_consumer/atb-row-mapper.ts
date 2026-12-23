import type { RawPriceMessage } from '@pricerush/shared-types';
import type { RawAtbProduct } from './atb.types';

export function toRawPriceMessage(
  item: RawAtbProduct,
  storeChain: string,
): RawPriceMessage {
  return {
    storeChain,
    rawName: item.title,
    price: item.price.toFixed(2),
    oldPrice: item.oldPrice !== null ? item.oldPrice.toFixed(2) : undefined,
    barcode: undefined, // TODO: у списку акцій штрихкоду немає, треба сторінка товару (фаза 2)
    category: item.categorySlug,
    imageUrl: item.imageUrl,
    sourceUrl: item.url,
    validUntil: item.validUntil,
    scrapedAt: new Date().toISOString(),
  };
}
