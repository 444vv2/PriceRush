import { Injectable } from '@nestjs/common';
import { HttpCrawler } from 'crawlee';
import { crawlerDefaults } from '../../crawling/crawler-defaults';
import type { BlyzenkoPromotionsPage } from './blyzenko.types';

// The /promotions page is a Vue app that renders this JSON; reading it directly
// avoids a headless browser (the page never reaches network idle).
const PROMOTIONS_URL =
  'https://blyzenko.ua/wp-json/wp/v2/blyzenko-page/promotions';

@Injectable()
export class BlyzenkoFetcher {
  async fetchPromotions(): Promise<BlyzenkoPromotionsPage> {
    let page: BlyzenkoPromotionsPage | null = null;

    const crawler = new HttpCrawler({
      ...crawlerDefaults(),
      requestHandler: async ({ json }) => {
        page = json as BlyzenkoPromotionsPage;
      },
    });
    await crawler.run([PROMOTIONS_URL]);

    if (!page) {
      throw new Error(`Blyzenko promotions not fetched from ${PROMOTIONS_URL}`);
    }
    return page;
  }
}
