// atb.fetcher.ts
import axios from 'axios';
import * as cheerio from 'cheerio';
import { AtbParser } from './atb.parser';
import { RawAtbProduct } from './atb.types';

const BASE_URL = 'https://www.atbmarket.com';
const USER_AGENT = 'PriceRushBot/1.0+https://github.com/444vv2/PriceRush';
const MAX_PAGES = 50;

export class AtbFetcher {
  private parser = new AtbParser();

  private async fetchHtml(url: string): Promise<string> {
    const { data } = await axios.get(url, {
      headers: { 'User-Agent': USER_AGENT },
      timeout: 10_000,
    });
    return data;
  }

  async discoverCategories(): Promise<string[]> {
    const html = await this.fetchHtml(`${BASE_URL}/promo/all`);
    const $ = cheerio.load(html);
    const slugs = new Set<string>();

    $('a[href^="/promo/"]').each((_, el) => {
      const href = $(el).attr('href') ?? '';
      const match = href.match(/^\/promo\/([^/?]+)/);
      if (match && match[1] !== 'all') {
        slugs.add(match[1]);
      }
    });

    return [...slugs];
  }

  async fetchCategory(slug: string): Promise<RawAtbProduct[]> {
    const all: RawAtbProduct[] = [];
    let page = 1;
    let prevFirstId: string | null = null;

    while (page <= MAX_PAGES) {
      const url = `${BASE_URL}/promo/${slug}${page > 1 ? `?page=${page}` : ''}`;
      const html = await this.fetchHtml(url);
      const products = this.parser
        .parse(html)
        .map((p) => ({ ...p, categorySlug: slug }));

      if (products.length === 0) break;
      const firstId = products[0].externalId;
      if (firstId === prevFirstId) break;

      all.push(...products);
      prevFirstId = firstId;
      page++;
      await new Promise((r) => setTimeout(r, 500));
    }

    return all;
  }

  async fetchAll(): Promise<RawAtbProduct[]> {
    const categories = await this.discoverCategories();
    const results: RawAtbProduct[] = [];

    for (const slug of categories) {
      const products = await this.fetchCategory(slug);
      results.push(...products);
      await new Promise((r) => setTimeout(r, 800));
    }

    return results;
  }
}
