import { BlyzenkoParser } from './blyzenko.parser';
import type { BlyzenkoPromotionsPage } from './blyzenko.types';

// Trimmed real response of /wp-json/wp/v2/blyzenko-page/promotions (2026-12-22).
const page: BlyzenkoPromotionsPage = {
  acf: {
    sale: [
      {
        image_product:
          'https://blyzenko.ua/wp-content/uploads/2026/12/kivi-foto.png',
        name_product: 'КІВІ',
        product_price: '99.99',
        sale_price: '74.99',
        sale_period: '17/12/2026',
        sale_period_to: '22/12/2026',
        producer: 'Голд, ціна за 500 г',
      },
    ],
    sale_suddenly: [
      {
        image_product: false,
        name_product: 'АВОКАДО',
        product_price: '29.99',
        sale_price: '29.99',
        sale_period: '21/12/2026',
        sale_period_to: '24/12/2026',
        producer: 'Хаас, ціна за 1 шт',
      },
    ],
  },
};

describe('BlyzenkoParser', () => {
  const products = new BlyzenkoParser().parse(page);

  it('reads both the "Акції" and "Раптово вигідні" blocks', () => {
    expect(products.map((p) => p.title)).toEqual(['КІВІ', 'АВОКАДО']);
  });

  it('maps prices, description and image, and derives the discount', () => {
    expect(products[0]).toMatchObject({
      title: 'КІВІ',
      description: 'Голд, ціна за 500 г',
      price: 74.99,
      oldPrice: 99.99,
      discountPercent: 25,
      imageUrl: 'https://blyzenko.ua/wp-content/uploads/2026/12/kivi-foto.png',
      validUntil: '2026-12-22',
    });
    expect(products[0].externalId).toMatch(/^[0-9a-f]{16}$/);
  });

  it('has no old price or discount when the price did not drop', () => {
    expect(products[1]).toMatchObject({
      oldPrice: null,
      discountPercent: null,
      imageUrl: null,
    });
  });

  it('has no validUntil when the end date is not DD/MM/YYYY', () => {
    const [product] = new BlyzenkoParser().parse({
      acf: { sale: [{ ...page.acf.sale![0], sale_period_to: '' }] },
    } as BlyzenkoPromotionsPage);

    expect(product.validUntil).toBeNull();
  });

  it('reads prices with a space as the thousands separator', () => {
    const [product] = new BlyzenkoParser().parse({
      acf: {
        sale: [{ ...page.acf.sale![0], product_price: '1 299,99', sale_price: '1 099,99' }],
      },
    } as BlyzenkoPromotionsPage);

    expect(product.price).toBe(1099.99);
    expect(product.oldPrice).toBe(1299.99);
  });

  it('keeps the lower price when the same item is in both blocks', () => {
    const kiwi = page.acf.sale![0];
    const products = new BlyzenkoParser().parse({
      acf: { sale: [kiwi], sale_suddenly: [{ ...kiwi, sale_price: '69.99' }] },
    } as BlyzenkoPromotionsPage);

    expect(products).toHaveLength(1);
    expect(products[0].price).toBe(69.99);
  });

  it('tolerates an empty block (ACF returns false)', () => {
    expect(
      new BlyzenkoParser().parse({ acf: { sale: false, sale_suddenly: [] } }),
    ).toEqual([]);
  });
});
