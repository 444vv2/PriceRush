import type { RawPriceMessage } from '@pricerush/shared-types';
import type { RawBlyzenkoProduct } from './blyzenko.types';

export function toRawPriceMessage(
  item: RawBlyzenkoProduct,
  storeChain: string,
): RawPriceMessage {
  return {
    storeChain,
    rawName: `${item.title} ${item.description}`.trim(),
    price: item.price.toFixed(2),
    oldPrice: item.oldPrice !== null ? item.oldPrice.toFixed(2) : undefined,
    barcode: undefined,
    category: undefined,
    imageUrl: item.imageUrl ?? undefined,
    validUntil: item.validUntil ?? undefined,
    scrapedAt: new Date().toISOString(),
  };
}
