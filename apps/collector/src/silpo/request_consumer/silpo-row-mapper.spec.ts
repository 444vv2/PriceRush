import type { RawPriceMessage } from '@pricerush/shared-types';
import { cheapestPerName } from './silpo-row-mapper';

const message = (rawName: string, price: string) => ({ rawName, price }) as RawPriceMessage;

describe('cheapestPerName', () => {
  it('keeps the lowest price of items with the same name', () => {
    expect(
      cheapestPerName([
        message('Кошик універсальний, шт', '384.00'),
        message('Кошик універсальний, шт', '99.00'),
        message('Кошик універсальний, шт', '109.00'),
        message('Кошик плетений, шт', '384.00'),
      ]),
    ).toEqual([
      message('Кошик універсальний, шт', '99.00'),
      message('Кошик плетений, шт', '384.00'),
    ]);
  });
});
