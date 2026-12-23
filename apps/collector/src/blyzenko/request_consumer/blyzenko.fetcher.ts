import { chromium, Browser } from 'playwright';

const URL = 'https://blyzenko.ua/promotions';
const USER_AGENT = 'PriceRushBot/1.0 (+github.com/444vv2/PriceRush)';
const MAX_SCROLLS = 60;
const SCROLL_PAUSE_MS = 800;

export class BlyzenkoFetcher {
  async fetchHtml(): Promise<string> {
    const browser: Browser = await chromium.launch({ headless: true });
    try {
      const context = await browser.newContext({ userAgent: USER_AGENT });
      const page = await context.newPage();

      await page.goto(URL, { waitUntil: 'networkidle', timeout: 30_000 });

      const CARD_SELECTOR = '#sales li.sale-item';

      let prevCount = 0;
      for (let i = 0; i < MAX_SCROLLS; i++) {
        await page.mouse.wheel(0, 4000);
        await page.waitForTimeout(SCROLL_PAUSE_MS);

        const count = await page.locator(CARD_SELECTOR).count();
        console.log(`Iteration ${i + 1}: ${count} items`);

        if (count === prevCount) {
          console.log('Number of items did not increase - stopping');
          break;
        }
        prevCount = count;
      }

      return await page.content();
    } finally {
      await browser.close();
    }
  }
}
