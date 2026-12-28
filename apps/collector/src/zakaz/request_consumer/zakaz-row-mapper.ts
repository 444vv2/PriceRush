import type { RawPriceMessage } from '@pricerush/shared-types';
import { isRealBarcode } from '@pricerush/shared-types';
import type { ZakazProduct } from './zakaz-api.types';
import { realIsoDate } from '../../crawling/date';

function kopiykyToUah(kopiykas: number): string {
  return (kopiykas / 100).toFixed(2);
}

export function toRawPriceMessage(
  item: ZakazProduct,
  storeChain: string,
): RawPriceMessage {
  // zakaz.ua sends GTIN-14 with a leading zero ("04820039802408"); other sources use EAN-13.
  const ean = (item.ean ?? '').replace(/^0(?=\d{13}$)/, '');
  const hasDiscount = item.discount.status && item.discount.old_price !== null;

  return {
    storeChain,
    // Weighed goods have no weight in the title; tell the normalizer the price is per 1 kg.
    rawName: item.unit === 'kg' ? `${item.title}, 1 кг` : item.title,
    price: kopiykyToUah(item.price),
    oldPrice: hasDiscount
      ? kopiykyToUah(item.discount.old_price as number)
      : undefined,
    barcode: isRealBarcode(ean) ? ean : undefined,
    brand: item.producer?.trademark?.trim() || undefined,
    category: item.category_id ?? undefined,
    imageUrl: item.img?.s350x350,
    sourceUrl: item.web_url,
    validUntil: hasDiscount
      ? (realIsoDate(item.discount.due_date ?? '') ?? undefined)
      : undefined,
    scrapedAt: new Date().toISOString(),
  };
}
