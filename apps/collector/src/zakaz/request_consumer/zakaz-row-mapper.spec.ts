import { toRawPriceMessage } from './zakaz-row-mapper';
import type { ZakazProduct } from './zakaz-api.types';

const product = (overrides: Partial<ZakazProduct>): ZakazProduct => ({
  ean: '04820039802408',
  sku: '220971',
  title: 'Сир Комо Голландія твердий нарізаний скибочками 45% 150г',
  unit: 'pcs',
  price: 9190,
  discount: {
    status: true,
    value: 25,
    old_price: 12270,
    due_date: '2026-12-22',
    display_value: true,
  },
  category_id: 'hard-cheese-auchan',
  img: { s350x350: 'https://img.zakaz.ua/cheese.jpg' },
  web_url: 'https://auchan.zakaz.ua/uk/products/sir-komo-150g--04820039802408/',
  producer: { trademark: 'Комо' },
  ...overrides,
});

describe('zakaz toRawPriceMessage', () => {
  it('converts kopiykas to UAH and keeps barcode, image and source url', () => {
    const msg = toRawPriceMessage(product({}), 'AUCHAN');

    expect(msg).toMatchObject({
      storeChain: 'AUCHAN',
      rawName: 'Сир Комо Голландія твердий нарізаний скибочками 45% 150г',
      price: '91.90',
      oldPrice: '122.70',
      barcode: '4820039802408',
      category: 'hard-cheese-auchan',
      imageUrl: 'https://img.zakaz.ua/cheese.jpg',
      sourceUrl:
        'https://auchan.zakaz.ua/uk/products/sir-komo-150g--04820039802408/',
      validUntil: '2026-12-22',
      brand: 'Комо',
    });
  });

  it('marks weighed goods as priced per 1 kg and drops chain-internal codes', () => {
    const msg = toRawPriceMessage(
      product({ title: 'Апельсин', unit: 'kg', ean: 'auchan02200182000000' }),
      'AUCHAN',
    );

    expect(msg.rawName).toBe('Апельсин, 1 кг');
    expect(msg.barcode).toBeUndefined();
  });

  it('has no validUntil without an active discount or with a malformed date', () => {
    const noDiscount = product({});
    noDiscount.discount = { ...noDiscount.discount, status: false };
    const badDate = product({});
    badDate.discount = { ...badDate.discount, due_date: '22.12.2026' };

    expect(toRawPriceMessage(noDiscount, 'AUCHAN').validUntil).toBeUndefined();
    expect(toRawPriceMessage(badDate, 'AUCHAN').validUntil).toBeUndefined();
  });
});
