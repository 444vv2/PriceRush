import { AtbParser } from './atb.parser';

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
});
