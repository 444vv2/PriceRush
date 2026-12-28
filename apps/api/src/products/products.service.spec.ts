import { drizzle } from 'drizzle-orm/node-postgres';
import { ProductsService, searchWords } from './products.service';

/** Captures the SQL instead of running it, so no database is needed. */
function setup() {
  const query = jest
    .fn<Promise<{ rows: unknown[] }>, [sql: unknown, params: unknown[]]>()
    .mockResolvedValue({ rows: [] });
  const service = new ProductsService(drizzle({ query } as never) as never);
  return { query, service, params: () => query.mock.calls[0][1] };
}

describe('ProductsService.search', () => {
  it('looks for each word on its own, in any order', async () => {
    const { service, params } = setup();
    await service.search('  молоко   яготинське ');
    expect(params()).toEqual(
      expect.arrayContaining(['%молоко%', '%яготинське%']),
    );
  });

  it('takes % and _ literally', async () => {
    const { service, params } = setup();
    await service.search('100%_');
    expect(params()).toContain('%100\\%\\_%');
  });

  it('matches any apostrophe', async () => {
    const { service, params } = setup();
    await service.search('мʼясо');
    expect(params()).toContain('%м_ясо%');
  });

  it('skips a lone punctuation mark', async () => {
    const { service, params } = setup();
    await service.search('сік - апельсин');
    expect(params()).toContain('%апельсин%');
    expect(params()).not.toContain('%-%');
  });

  it('gives the store page search the same words', () => {
    expect(searchWords(' сік - апельсин & 1л ')).toEqual(['сік', 'апельсин', '1л']);
  });

  it('does not query for a blank search', async () => {
    const { query, service } = setup();
    expect(await service.search('  - ')).toEqual([]);
    expect(query).not.toHaveBeenCalled();
  });
});
