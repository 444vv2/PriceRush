import type { RawPriceMessage } from '@pricerush/shared-types';
import type { RawRukavychkaProduct } from './rukavychka.types';
import { isRealBarcode } from '@pricerush/shared-types';

export function toRawPriceMessage(
  item: RawRukavychkaProduct,
  storeChain: string,
): RawPriceMessage {
  return {
    storeChain,
    rawName: item.title,
    price: item.price.toFixed(2),
    oldPrice: item.oldPrice !== null ? item.oldPrice.toFixed(2) : undefined,
    barcode: isRealBarcode(item.externalId) ? item.externalId : undefined,
    category: undefined,
    imageUrl: undefined,
    sourceUrl: item.url || undefined,
    scrapedAt: new Date().toISOString(),
  };
}
