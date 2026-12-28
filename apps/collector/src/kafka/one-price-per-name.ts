import type { RawPriceMessage } from '@pricerush/shared-types';

/**
 * Chains sell different items under one title. The normalizer tells them apart only
 * by barcode; the rest would be one product whose price jumps at every collection.
 * So a name without a barcode is sent once, at its lowest price, and not at all when
 * the chain also has it with a barcode.
 */
export function onePricePerName(messages: RawPriceMessage[]): RawPriceMessage[] {
  const withBarcode = messages.filter((message) => message.barcode);
  const taken = new Set(withBarcode.map((message) => message.rawName));
  const cheapest = new Map<string, RawPriceMessage>();
  for (const message of messages) {
    if (message.barcode || taken.has(message.rawName)) continue;
    const seen = cheapest.get(message.rawName);
    if (!seen || Number(message.price) < Number(seen.price)) cheapest.set(message.rawName, message);
  }
  return [...withBarcode, ...cheapest.values()];
}
