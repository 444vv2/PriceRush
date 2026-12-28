import { AtbParser, promoEndDate } from './atb.parser';

describe('AtbParser', () => {
  let parser: AtbParser;

  beforeEach(() => {
    parser = new AtbParser();
  });

  it('parses products with discount (old + new price + badge)', () => {
    const html = `
      <div class="catalog-list">
        <article class="catalog-item">
          <div class="catalog-item__photo">
            <div class="catalog-item__labels">
              <span>-37%</span>
            </div>
          </div>
          <div class="catalog-item-title">
            <a href="/product/pivo-0-9-l-cernigivske-bile-pet">Пиво 0,9 л Чернігівське Біле ПЕТ</a>
          </div>
          <div class="catalog-item__bottom">
            <div>
              <data class="product-price__bottom"><span>68.<span class="product-price__coin">00</span></span></data>
              <data class="product-price__top"><span>42.<span class="product-price__coin">50</span></span></data>
            </div>
          </div>
        </article>
      </div>
    `;

    const result = parser.parse(html);

    expect(result).toHaveLength(1);
    expect(result[0]).toEqual({
      externalId: 'pivo-0-9-l-cernigivske-bile-pet',
      title: 'Пиво 0,9 л Чернігівське Біле ПЕТ',
      price: 42.5,
      oldPrice: 68.0,
      discountPercent: 37,
      url: 'https://www.atbmarket.com/product/pivo-0-9-l-cernigivske-bile-pet',
    });
  });

  it('parses a product without a discount (no old price, no badge)', () => {
    const html = `
      <div class="catalog-list">
        <article class="catalog-item">
          <div class="catalog-item__photo">
            <div class="catalog-item__labels"></div>
          </div>
          <div class="catalog-item-title">
            <a href="/product/pivo-0-5-l-stella-artois">Пиво 0,5 л Stella Artois</a>
          </div>
          <div class="catalog-item__bottom">
            <div>
              <data class="product-price__top"><span>42.<span class="product-price__coin">50</span></span></data>
            </div>
          </div>
        </article>
      </div>
    `;

    const result = parser.parse(html);

    expect(result[0].oldPrice).toBeNull();
    expect(result[0].discountPercent).toBeNull();
  });

  it('returns an empty array when there are no catalog items', () => {
    const html = `<div class="catalog-list"></div>`;

    const result = parser.parse(html);

    expect(result).toEqual([]);
  });

  it('skips an article with no price (malformed markup)', () => {
    const html = `
      <div class="catalog-list">
        <article class="catalog-item">
          <div class="catalog-item-title">
            <a href="/product/broken-item">Зламаний товар</a>
          </div>
          <div class="catalog-item__bottom">
            <div></div>
          </div>
        </article>
      </div>
    `;

    const result = parser.parse(html);

    expect(result).toEqual([]);
  });

  it('parses multiple items on one page', () => {
    const html = `
      <div class="catalog-list">
        <article class="catalog-item">
          <div class="catalog-item-title"><a href="/product/item-1">Товар 1</a></div>
          <div class="catalog-item__bottom">
            <div><data class="product-price__top"><span>10.<span class="product-price__coin">00</span></span></data></div>
          </div>
        </article>
        <article class="catalog-item">
          <div class="catalog-item-title"><a href="/product/item-2">Товар 2</a></div>
          <div class="catalog-item__bottom">
            <div><data class="product-price__top"><span>20.<span class="product-price__coin">00</span></span></data></div>
          </div>
        </article>
      </div>
    `;

    const result = parser.parse(html);

    expect(result).toHaveLength(2);
    expect(result.map((p) => p.externalId)).toEqual(['item-1', 'item-2']);
  });

  it('reads the discount from a badge that also carries the promo end date', () => {
    const html = `
      <article class="catalog-item">
        <div class="catalog-item__photo">
          <div class="catalog-item__labels">
            <span class="custom-product-label"> -55% <span class="custom-product-label__date">до 05.01</span> </span>
          </div>
          <img class="catalog-item__img" src="https://src.zakaz.atbmarket.com/cache/photos/68881/catalog_list_68881.jpg">
        </div>
        <div class="catalog-item__title"><a href="/product/loksina-65-g-glads">Локшина 65 г Glads</a></div>
        <div class="catalog-item__bottom">
          <div>
            <data class="product-price__top"><span>24.<span>90</span></span></data>
            <data class="product-price__bottom"><span>55.<span>90</span></span></data>
          </div>
        </div>
      </article>
    `;

    const [product] = parser.parse(html, new Date(2026, 11, 22));

    expect(product.discountPercent).toBe(55);
    expect(product.validUntil).toBe('2027-01-05');
    expect(product.price).toBe(24.9);
    expect(product.oldPrice).toBe(55.9);
    expect(product.imageUrl).toBe(
      'https://src.zakaz.atbmarket.com/cache/photos/68881/catalog_list_68881.jpg',
    );
  });

  describe('promoEndDate', () => {
    const dec22 = new Date(2026, 11, 22);

    it('rolls a January date seen in December over to next year', () => {
      expect(promoEndDate('до 05.01', dec22)).toBe('2027-01-05');
    });

    it('keeps a later date in the current year', () => {
      expect(promoEndDate('до 28.12', dec22)).toBe('2026-12-28');
    });

    it('keeps a date that ended a few days ago in the current year', () => {
      expect(promoEndDate('до 20.12', dec22)).toBe('2026-12-20');
    });

    it('takes a December date seen in January as last year\'s', () => {
      const jan5 = new Date(2027, 0, 5);
      expect(promoEndDate('до 28.12', jan5)).toBe('2026-12-28');
      expect(promoEndDate('до 15.01', jan5)).toBe('2027-01-15');
    });

    it('returns null without a valid DD.MM date', () => {
      expect(promoEndDate('', dec22)).toBeNull();
      expect(promoEndDate('до 31.13', dec22)).toBeNull();
      expect(promoEndDate('до 31.11', dec22)).toBeNull();
    });
  });

  it('treats the relative "no photo" placeholder as no image', () => {
    const html = `
      <article class="catalog-item">
        <img class="catalog-item__img" src="/image/none.webp">
        <div class="catalog-item__title"><a href="/product/hlib">Хліб</a></div>
        <div class="catalog-item__bottom"><div>
          <data class="product-price__top"><span>19.<span>90</span></span></data>
        </div></div>
      </article>
    `;

    expect(parser.parse(html)[0].imageUrl).toBeUndefined();
  });

  it('skips cards without a product link', () => {
    const html = `
      <article class="catalog-item">
        <div class="catalog-item__title"><a>Хліб</a></div>
        <div class="catalog-item__bottom"><div>
          <data class="product-price__top"><span>19.<span>90</span></span></data>
        </div></div>
      </article>`;

    expect(parser.parse(html)).toEqual([]);
  });

});
