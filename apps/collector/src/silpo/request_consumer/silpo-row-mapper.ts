import type { RawPriceMessage } from '@pricerush/shared-types';
import type { RawSilpoProduct } from './silpo.types';

/**
 * One message per name, the cheapest. Silpo sells different items under one title
 * and gives no barcode, so later they would be one product with two prices.
 */
export function cheapestPerName(messages: RawPriceMessage[]): RawPriceMessage[] {
  const byName = new Map<string, RawPriceMessage>();
  for (const message of messages) {
    const seen = byName.get(message.rawName);
    if (!seen || Number(message.price) < Number(seen.price)) byName.set(message.rawName, message);
  }
  return [...byName.values()];
}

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
