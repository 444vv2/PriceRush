import { CheerioCrawler } from 'crawlee';
import * as cheerio from 'cheerio';
import { crawlerDefaults } from '../../crawling/crawler-defaults';
import { AtbParser } from './atb.parser';
import { RawAtbProduct } from './atb.types';

const BASE_URL = 'https://www.atbmarket.com';
const MAX_PAGES_PER_CATEGORY = 100;

type Label = 'INDEX' | 'CATEGORY' | 'PAGE';

export class AtbFetcher {
  private parser = new AtbParser();

  /** Promo category slugs linked from /promo/all (e.g. "sale_tovari"). */
  discoverCategories(html: string): string[] {
    const $ = cheerio.load(html);
    const slugs = new Set<string>();

    $('a[href^="/promo/"]').each((_, el) => {
      const match = ($(el).attr('href') ?? '').match(/^\/promo\/([^/?#]+)/);
      if (match && match[1] !== 'all') slugs.add(match[1]);
    });

    return [...slugs];
  }

  async fetchAll(): Promise<RawAtbProduct[]> {
    // A product can sit in several promo categories; keep the first one seen.
    const byId = new Map<string, RawAtbProduct>();

    const crawler = new CheerioCrawler({
      ...crawlerDefaults(),
      requestHandler: async ({ request, body, addRequests }) => {
        const html = body.toString();
        const label = request.label as Label;
        const slug = request.userData.slug as string;

        if (label === 'INDEX') {
          await addRequests(
            this.discoverCategories(html).map((s) => ({
              url: `${BASE_URL}/promo/${s}`,
              label: 'CATEGORY',
              userData: { slug: s },
            })),
          );
          return;
        }

        for (const product of this.parser.parse(html)) {
          if (!byId.has(product.externalId)) {
            byId.set(product.externalId, { ...product, categorySlug: slug });
          }
        }

        if (label === 'CATEGORY') {
          const last = Math.min(
            this.parser.parseLastPage(html),
            MAX_PAGES_PER_CATEGORY,
          );
          await addRequests(
            Array.from({ length: last - 1 }, (_, i) => ({
              url: `${BASE_URL}/promo/${slug}?page=${i + 2}`,
              label: 'PAGE',
              userData: { slug },
            })),
          );
        }
      },
    });

    await crawler.run([{ url: `${BASE_URL}/promo/all`, label: 'INDEX' }]);
    return [...byId.values()];
  }
}
