import { Injectable } from '@nestjs/common';
import type { ZakazPromotionsResponse } from './zakaz-api.types';

const USER_AGENT =
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36';

const ZAKAZ_REPRESENTATIVE_STORE_ID: Record<string, string> = {
  novus: 'TODO_NOVUS_STORE_ID',
};

@Injectable()
export class ZakazApiClient {
  resolveStoreId(storeChain: string): string {
    const storeId = ZAKAZ_REPRESENTATIVE_STORE_ID[storeChain];
    if (!storeId) {
      throw new Error(
        `No representative store id configured for chain: ${storeChain}`,
      );
    }
    return storeId;
  }

  async fetchPromotions(storeChain: string): Promise<ZakazPromotionsResponse> {
    const externalStoreId = this.resolveStoreId(storeChain);
    const url = `https://stores-api.zakaz.ua/stores/${externalStoreId}/products/filter_by_category/promotions/`;

    const res = await fetch(url, {
      headers: { 'User-Agent': USER_AGENT, Accept: 'application/json' },
    });

    if (!res.ok) {
      throw new Error(
        `Zakaz.ua response ${res.status} for chain ${storeChain}`,
      );
    }

    return res.json() as Promise<ZakazPromotionsResponse>;
  }
}
