const row = { current: {} as Record<string, unknown> };
const set = jest.fn();

jest.mock('./db', () => {
  const chain = (rows: () => unknown[]) => {
    const step: Record<string, unknown> = {
      then: (resolve: (value: unknown[]) => void) => resolve(rows()),
    };
    for (const name of ['from', 'where', 'orderBy', 'limit', 'returning']) {
      step[name] = () => step;
    }
    return step;
  };
  return {
    db: {
      // Only the store is read by selected columns, the price row is read whole.
      select: (columns?: unknown) =>
        chain(() => [columns ? { id: 'store-id' } : row.current]),
      update: () => ({
        set: (values: Record<string, unknown>) => {
          set(values);
          return chain(() => [{ ...row.current, ...values }]);
        },
      }),
    },
  };
});
jest.mock('./matching/product-matcher', () => ({
  upsertProduct: jest.fn().mockResolvedValue({ productId: 'product-id' }),
}));
jest.mock('./pricing/price-diff-detector', () => ({
  detectPriceDiff: jest.fn().mockResolvedValue(null),
  NEWEST_FIRST: [],
}));
jest.mock('./kafka/producer', () => ({ publishPriceEvent: jest.fn() }));
jest.mock('./redis/publisher', () => ({ publishPriceUpdate: jest.fn() }));

import type { RawPriceMessage } from '@pricerush/shared-types';
import { processRawPrice } from './process-raw-price';
import { publishPriceEvent } from './kafka/producer';
import { publishPriceUpdate } from './redis/publisher';

const MSG: RawPriceMessage = {
  storeChain: 'SILPO',
  rawName: 'Сир 200г',
  price: '80.00',
  oldPrice: '100.00',
  scrapedAt: '2026-12-28T10:00:00.000Z',
};

describe('processRawPrice, unchanged price', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    row.current = {
      id: 'price-id',
      price: '80.00',
      oldPrice: '100.00',
      discountPercent: '20',
      bulkPrice: null,
      bulkMinQuantity: null,
      isPromo: true,
      validUntil: null,
      collectedAt: new Date('2026-12-27T10:00:00Z'),
    };
  });

  it('tells nobody when the offer is the same', async () => {
    await processRawPrice(MSG);
    expect(publishPriceUpdate).not.toHaveBeenCalled();
  });

  it('shows open pages an offer that changed at the same price', async () => {
    await processRawPrice({ ...MSG, bulkPrice: '70.00', bulkMinQuantity: 2 });
    expect(publishPriceUpdate).toHaveBeenCalledWith(
      expect.objectContaining({ id: 'price-id', bulkPrice: '70.00' }),
    );
  });

  it('does not take a lower crossed-out price for a promo', async () => {
    await processRawPrice({ ...MSG, oldPrice: '75.00' });
    expect(set).toHaveBeenCalledWith(
      expect.objectContaining({ oldPrice: null, isPromo: false }),
    );
    // Otherwise the bot would compare a bulk price with it and see no discount.
    expect(publishPriceEvent).toHaveBeenCalledWith(
      expect.objectContaining({ oldPrice: undefined }),
    );
  });
});
