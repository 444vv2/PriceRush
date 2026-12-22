import { Injectable } from '@nestjs/common';
import { CheerioCrawler } from 'crawlee';
import { crawlerDefaults } from '../../crawling/crawler-defaults';
import { RukavychkaParser } from './rukavychka.parser';
import { RawRukavychkaProduct } from './rukavychka.types';

const SPECIALS_URL = 'https://market.rukavychka.ua/specials/';
const MAX_PAGES = 200;

const pageUrl = (page: number) =>
  page > 1 ? `${SPECIALS_URL}?page=${page}` : SPECIALS_URL;

@Injectable()
export class RukavychkaFetcher {
  constructor(private readonly parser: RukavychkaParser) {}

  async fetchAll(): Promise<RawRukavychkaProduct[]> {
    const byId = new Map<string, RawRukavychkaProduct>();

    const crawler = new CheerioCrawler({
      ...crawlerDefaults(),
      requestHandler: async ({ request, body, addRequests }) => {
        const html = body.toString();
        for (const product of this.parser.parse(html)) {
          byId.set(product.externalId, product);
        }

        // Page 1 knows the page count, so the rest are queued at once and fetched concurrently.
        if (request.userData.first) {
          const last = Math.min(this.parser.parseLastPage(html), MAX_PAGES);
          await addRequests(
            Array.from({ length: last - 1 }, (_, i) => pageUrl(i + 2)),
          );
        }
      },
    });

    await crawler.run([{ url: pageUrl(1), userData: { first: true } }]);
    return [...byId.values()];
  }
}
