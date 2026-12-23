import { chromium, Browser, Page } from 'playwright';
import { SilpoParser } from './silpo.parser';

const BASE_URL = 'https://silpo.ua/offers';
const USER_AGENT =
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/151.0.0.0 Safari/537.36';
const CARD_SELECTOR = 'article.product-card';
const MAX_PAGES = 100;

export class SilpoFetcher {
  private parser = new SilpoParser();

  async fetchAllPagesHtml(): Promise<string[]> {
    const browser: Browser = await chromium.launch({ headless: true });
    const pagesHtml: string[] = [];

    try {
      const context = await browser.newContext({ userAgent: USER_AGENT });
      const page: Page = await context.newPage();

      let pageNum = 1;
      let prevFirstId: string | null = null;

      while (pageNum <= MAX_PAGES) {
        const url = `${BASE_URL}${pageNum > 1 ? `?page=${pageNum}` : ''}`;
        await page.goto(url, {
          waitUntil: 'domcontentloaded',
          timeout: 30_000,
        });

        const count = await page.locator(CARD_SELECTOR).count();
        if (count === 0) break;

        const html = await page.content();
        const firstId = this.parser.parse(html)[0]?.externalId ?? null;

        if (firstId && firstId === prevFirstId) break;

        pagesHtml.push(html);
        prevFirstId = firstId;
        pageNum++;
      }

      return pagesHtml;
    } finally {
      await browser.close();
    }
  }
}
