import type { RawPriceMessage } from '@pricerush/shared-types';
import type { ZakazProduct } from './zakaz-api.types';

export function isRealBarcode(ean: string): boolean {
  return /^\d{8}$|^\d{13}$/.test(ean);
}

function kopiykyToUah(kopiykas: number): string {
  return (kopiykas / 100).toFixed(2);
}

export function toRawPriceMessage(
  item: ZakazProduct,
  storeChain: string,
  storeExternalId: string,
): RawPriceMessage {
  const hasDiscount = item.discount.status && item.discount.old_price !== null;

  return {
    storeChain,
    storeExternalId,
    rawName: item.title,
    price: kopiykyToUah(item.price),
    oldPrice: hasDiscount
      ? kopiykyToUah(item.discount.old_price as number)
      : undefined,
    barcode: isRealBarcode(item.ean) ? item.ean : undefined,
    category: item.category_id ?? undefined,
    imageUrl: item.img?.s350x350,
    scrapedAt: new Date().toISOString(),
  };
}
