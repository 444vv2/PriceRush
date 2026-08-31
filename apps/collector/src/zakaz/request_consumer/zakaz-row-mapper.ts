import type { RawPriceMessage } from '@pricerush/shared-types';
import { isRealBarcode } from '@pricerush/shared-types';
import type { ZakazProduct } from './zakaz-api.types';

function kopiykyToUah(kopiykas: number): string {
  return (kopiykas / 100).toFixed(2);
}

export function toRawPriceMessage(
  item: ZakazProduct,
  storeChain: string,
): RawPriceMessage {
  const hasDiscount = item.discount.status && item.discount.old_price !== null;

  return {
    storeChain,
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
