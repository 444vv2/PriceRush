import type { ZakazPromotionsResponse } from './zakaz-api.types';

const USER_AGENT =
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36';

export async function fetchPromotions(
  externalStoreId: string,
): Promise<ZakazPromotionsResponse> {
  const url = `https://stores-api.zakaz.ua/stores/${externalStoreId}/products/filter_by_category/promotions/`;

  const res = await fetch(url, {
    headers: {
      'User-Agent': USER_AGENT,
      Accept: 'application/json',
    },
  });

  if (!res.ok) {
    throw new Error(
      `Zakaz.ua response ${res.status} for store ${externalStoreId}`,
    );
  }

  return res.json() as Promise<ZakazPromotionsResponse>;
}
