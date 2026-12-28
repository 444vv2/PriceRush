import { PricesService } from './prices.service';

describe('PricesService store discounts cache', () => {
  /** A cached page of one item; the database has two. */
  const setup = () => {
    const page = { items: [{ price: { id: 'a', storeId: 's' } }, { price: { id: 'b', storeId: 's' } }] };
    const select = jest.fn((fields: object) => {
      const rows = Promise.resolve('count' in fields ? [{ count: 2 }] : page.items);
      const query: object = Object.assign(rows, {
        from: () => query,
        innerJoin: () => query,
        where: () => query,
        orderBy: () => query,
        limit: () => query,
        offset: () => query,
      });
      return query;
    });
    const subquery = { from: () => subquery, where: () => subquery, orderBy: () => subquery };
    const redis = {
      get: jest.fn().mockResolvedValue(
        JSON.stringify({ items: [{ id: 'cached', collectedAt: '2026-12-28T00:00:00Z' }], total: 1 }),
      ),
      set: jest.fn(),
    };
    const db = { select, selectDistinctOn: () => subquery };
    return { redis, service: new PricesService(db as never, redis as never) };
  };

  it('serves the default first page from the cache', async () => {
    const { service } = setup();
    const { items } = await service.findDiscountsByStore('s');
    expect(items).toEqual([{ id: 'cached', collectedAt: new Date('2026-12-28T00:00:00Z') }]);
  });

  it('does not keep a page past midnight in Kyiv, when promos end', async () => {
    jest.useFakeTimers({ now: new Date('2026-12-27T21:55:00Z') });
    const { redis, service } = setup();
    redis.get.mockResolvedValue(null);
    await service.findDiscountsByStore('s');
    jest.useRealTimers();
    expect(redis.set).toHaveBeenCalledWith(expect.anything(), expect.anything(), 'EX', 5 * 60);
  });

  it('keeps a page of another size out of the cache', async () => {
    const { redis, service } = setup();
    const { items } = await service.findDiscountsByStore('s', 1, 100);
    expect(items).toHaveLength(2);
    expect(redis.get).not.toHaveBeenCalled();
    expect(redis.set).not.toHaveBeenCalled();
  });
});
