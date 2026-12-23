import * as cheerio from 'cheerio';

/** Highest `?page=N` among the page's links; 1 when there is no pagination. */
export function lastPageNumber(html: string): number {
  const $ = cheerio.load(html);
  let last = 1;
  $('a[href*="page="]').each((_, el) => {
    const page = Number(($(el).attr('href') ?? '').match(/[?&]page=(\d+)/)?.[1]);
    if (page > last) last = page;
  });
  return last;
}
