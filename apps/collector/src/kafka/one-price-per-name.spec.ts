import type { RawPriceMessage } from '@pricerush/shared-types';
import { onePricePerName } from './one-price-per-name';

const message = (rawName: string, price: string, barcode?: string) =>
  ({ rawName, price, barcode }) as RawPriceMessage;

describe('onePricePerName', () => {
  it('keeps the lowest price of a name without a barcode', () => {
    const basket = 'Кошик універсальний, шт';
    expect(
      onePricePerName([message(basket, '384.00'), message(basket, '99.00'), message(basket, '109.00')]),
    ).toEqual([message(basket, '99.00')]);
  });

  it('keeps every item that has a barcode and drops its namesake without one', () => {
    const cake = 'Кекс 300г';
    const known = [message(cake, '50.00', '1'), message(cake, '70.00', '2')];
    expect(onePricePerName([message(cake, '40.00'), ...known])).toEqual(known);
  });
});
