import { Injectable } from '@nestjs/common';
import { HttpCrawler } from 'crawlee';
import { crawlerDefaults } from '../../crawling/crawler-defaults';
import type { ZakazProduct, ZakazPromotionsResponse } from './zakaz-api.types';

const API_URL = 'https://stores-api.zakaz.ua/stores';
const PER_PAGE = 100; // API maximum
const MAX_PAGES = 200;
// Without it the API returns English titles, which the normalizer cannot match.
const HEADERS = { 'Accept-Language': 'uk', Accept: 'application/json' };

const ZAKAZ_REPRESENTATIVE_STORE_ID: Record<string, string> = {
  novus: '482010201',
  metro: '48215637',
  auchan: '48246409',
};

const pageUrl = (storeId: string, page: number) =>
  `${API_URL}/${storeId}/products/filter_by_category/promotions/?per_page=${PER_PAGE}&page=${page}`;

@Injectable()
export class ZakazApiClient {
  resolveStoreId(storeChain: string): string {
    // stores.chain is upper-case in the DB ("NOVUS"), the map is keyed lower-case.
    const storeId = ZAKAZ_REPRESENTATIVE_STORE_ID[storeChain.toLowerCase()];
    if (!storeId) {
      throw new Error(
        `No representative store id configured for chain: ${storeChain}`,
      );
    }
    return storeId;
  }

  async fetchPromotions(storeChain: string): Promise<ZakazPromotionsResponse> {
    const storeId = this.resolveStoreId(storeChain);
    const bySku = new Map<string, ZakazProduct>();
    let count = 0;

    const crawler = new HttpCrawler({
      ...crawlerDefaults(),
      requestHandler: async ({ request, json, addRequests }) => {
        const page = json as ZakazPromotionsResponse;
        for (const item of page.results) bySku.set(item.sku, item);

        if (request.userData.first) {
          count = page.count;
          const last = Math.min(Math.ceil(count / PER_PAGE), MAX_PAGES);
          await addRequests(
            Array.from({ length: last - 1 }, (_, i) => ({
              url: pageUrl(storeId, i + 2),
              headers: HEADERS,
            })),
          );
        }
      },
    });

    await crawler.run([
      { url: pageUrl(storeId, 1), headers: HEADERS, userData: { first: true } },
    ]);

    return { count, results: [...bySku.values()] };
  }
}
