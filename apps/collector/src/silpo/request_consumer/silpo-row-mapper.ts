import type { RawPriceMessage } from '@pricerush/shared-types';
import type { RawSilpoProduct } from './silpo.types';

export function toRawPriceMessage(
  item: RawSilpoProduct,
  storeChain: string,
): RawPriceMessage {
  return {
    storeChain,
    rawName: item.weight ? `${item.title}, ${item.weight}` : item.title,
    price: item.price.toFixed(2),
    oldPrice: item.oldPrice !== null ? item.oldPrice.toFixed(2) : undefined,
    bulkPrice: item.bulk?.price.toFixed(2),
    bulkMinQuantity: item.bulk?.minQuantity,
    barcode: undefined,
    category: undefined,
    imageUrl: item.imageUrl ?? undefined,
    sourceUrl: item.url || undefined,
    scrapedAt: new Date().toISOString(),
  };
}
