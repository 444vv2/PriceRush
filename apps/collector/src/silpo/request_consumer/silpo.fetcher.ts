import { Injectable } from '@nestjs/common';
import { PlaywrightCrawler } from 'crawlee';
import { crawlerDefaults } from '../../crawling/crawler-defaults';
import { lastPageNumber } from '../../crawling/pagination';
import { SilpoParser } from './silpo.parser';
import { RawSilpoProduct } from './silpo.types';

const OFFERS_URL = 'https://silpo.ua/offers';
const CARD_SELECTOR = 'article.product-card';
const MAX_PAGES = 600;
const BLOCKED_RESOURCES = new Set(['image', 'font', 'media']);

const pageUrl = (page: number) =>
  page > 1 ? `${OFFERS_URL}?page=${page}` : OFFERS_URL;

/**
 * Silpo answers plain HTTP with 403 (Cloudflare), so pages are rendered in a
 * browser. Cards are server-rendered, so DOMContentLoaded is enough.
 */
@Injectable()
export class SilpoFetcher {
  constructor(private readonly parser: SilpoParser) {}

  async fetchAll(): Promise<RawSilpoProduct[]> {
    const byId = new Map<string, RawSilpoProduct>();

    const crawler = new PlaywrightCrawler({
      ...crawlerDefaults(),
      preNavigationHooks: [
        async ({ page, gotoOptions }) => {
          gotoOptions.waitUntil = 'domcontentloaded';
          await page.route('**/*', (route) =>
            BLOCKED_RESOURCES.has(route.request().resourceType())
              ? route.abort()
              : route.continue(),
          );
        },
      ],
      requestHandler: async ({ request, page, addRequests }) => {
        await page.waitForSelector(CARD_SELECTOR, { timeout: 20_000 });
        const html = await page.content();

        for (const product of this.parser.parse(html)) {
          byId.set(product.externalId, product);
        }

        if (request.userData.first) {
          const last = Math.min(lastPageNumber(html), MAX_PAGES);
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
