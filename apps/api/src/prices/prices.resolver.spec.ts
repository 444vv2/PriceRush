import { PricesResolver } from './prices.resolver';

const findPromosEndingOn = jest.fn();
const resolver = Object.assign(Object.create(PricesResolver.prototype), {
  pricesService: { findPromosEndingOn },
}) as PricesResolver;

it('treats a null filter as no filter', async () => {
  const findDiscountsByStore = jest.fn();
  Object.assign(resolver, { pricesService: { findPromosEndingOn, findDiscountsByStore } });
  await resolver.storeDiscounts('s', 1, 20, null);
  expect(findDiscountsByStore).toHaveBeenCalledWith('s', 1, 20, undefined);
});

describe('PricesResolver.promosEndingOn', () => {
  it('passes a real date on', () => {
    resolver.promosEndingOn('2026-12-31', null, 1, 20);
    expect(findPromosEndingOn).toHaveBeenCalledWith('2026-12-31', undefined, 1, 20);
  });

  it.each(['2026-02-31', '31.12.2026', '2026-12-31T00:00:00Z', ''])(
    'rejects %p before it reaches the database',
    (date) => {
      expect(() => resolver.promosEndingOn(date, null, 1, 20)).toThrow(
        'date must be YYYY-MM-DD',
      );
    },
  );
});
