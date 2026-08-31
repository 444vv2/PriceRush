import axios from 'axios';
import { RukavychkaParser } from './rukavychka.parser';
import { RawRukavychkaProduct } from './rukavychka.types';

const BASE_URL = 'https://market.rukavychka.ua';
const USER_AGENT = 'PriceRushBot/1.0+github.com/444vv2/PriceRush';
const MAX_PAGES = 100;

export class RukavychkaFetcher {
  private parser = new RukavychkaParser();

  private async fetchHtml(url: string): Promise<string> {
    const { data } = await axios.get(url, {
      headers: { 'User-Agent': USER_AGENT },
      timeout: 10_000,
    });
    return data;
  }

  async fetchAll(): Promise<RawRukavychkaProduct[]> {
    const all: RawRukavychkaProduct[] = [];
    let page = 1;

    while (page <= MAX_PAGES) {
      const url = `${BASE_URL}/specials/${page > 1 ? `?page=${page}` : ''}`;
      const html = await this.fetchHtml(url);
      const products = this.parser.parse(html);

      if (products.length === 0) break;

      all.push(...products);
      page++;
      await new Promise((r) => setTimeout(r, 500));
    }

    return all;
  }
}
