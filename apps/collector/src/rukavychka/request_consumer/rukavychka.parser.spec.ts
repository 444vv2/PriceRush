// rukavychka.parser.spec.ts
import { RukavychkaParser } from './rukavychka.parser';

describe('RukavychkaParser', () => {
  it('parses a product with a real discount', () => {
    const html = `
      <div class="fm-category-products">
        <div><div>
          <div class="fm-module-img">
            <div class="fm-module-stickers"><div>-26%</div></div>
          </div>
          <div class="fm-category-product-caption">
            <div class="fm-module-title"><a href="/product/mylo-superxi">МИЛО ТУАЛЕТНЕ SUPERMAXI</a></div>
            <div class="fm-category-product-model">Код товару: 1905010444</div>
            <div class="fm-module-price mt-auto">
              <div class="fm-module-price-top d-flex align-items-center justify-content-center"><span>47.00 грн.</span></div>
              <div class="fm-module-price-bottom"><span>34.90 грн.</span></div>
            </div>
          </div>
        </div></div>
      </div>
    `;

    const [product] = new RukavychkaParser().parse(html);

    expect(product).toEqual({
      externalId: '1905010444',
      title: 'МИЛО ТУАЛЕТНЕ SUPERMAXI',
      price: 34.9,
      oldPrice: 47.0,
      discountPercent: 26,
      url: '/product/mylo-superxi',
    });
  });

  it('treats equal old/new price as no real discount', () => {
    const html = `
      <div class="fm-category-products">
        <div><div>
          <div class="fm-module-img">
            <div class="fm-module-stickers"><div>-0%</div></div>
          </div>
          <div class="fm-category-product-caption">
            <div class="fm-module-title"><a href="/product/sik">СІК ВИНОГРАД/ЯБЛУКО</a></div>
            <div class="fm-category-product-model">Код товару: 1602020292</div>
            <div class="fm-module-price mt-auto">
              <div class="fm-module-price-top d-flex align-items-center justify-content-center"><span>22.90 грн.</span></div>
              <div class="fm-module-price-bottom"><span>22.90 грн.</span></div>
            </div>
          </div>
        </div></div>
      </div>
    `;

    const [product] = new RukavychkaParser().parse(html);

    expect(product.oldPrice).toBeNull();
  });

  it.each([
    ['АПЕЛЬСИН 1КГ', '0.1', 75.9, 90.9],
    ['ЦУКЕРКИ ДЖЕК 1КГ КОНТІ', '1', 7.59, 9.09],
    ['ФАРШ КУРЯЧИЙ (ціна за 100г)', '0.1', 7.59, 9.09],
  ])('reads the price of %s sold by %s', (title, step, price, oldPrice) => {
    const html = `
      <div class="fm-module-item">
        <div class="fm-category-product-caption">
          <div class="fm-category-product-model">Код товару: 1101010010</div>
          <div class="fm-module-title"><a href="/apelsini">${title}</a></div>
          <div class="fm-module-price-top"><span>9.09 грн.</span></div>
          <div class="fm-module-price-bottom"><span>7.59 грн.</span></div>
          <input class="min-qty" type="hidden" value="0.1">
          <input class="order_step" type="hidden" value="${step}">
        </div>
      </div>`;

    const [product] = new RukavychkaParser().parse(html);

    expect(product.price).toBeCloseTo(price, 5);
    expect(product.oldPrice).toBeCloseTo(oldPrice, 5);
  });

  it('returns empty array for page with no offers', () => {
    const html = `<div>Немає спеціальних пропозицій</div>`;
    expect(new RukavychkaParser().parse(html)).toEqual([]);
  });

  it('reads the last page number from pagination links', () => {
    const html = `
      <ul class="pagination">
        <li><a href="https://market.rukavychka.ua/specials/?page=2">2</a></li>
        <li><a href="https://market.rukavychka.ua/specials/?page=53">&gt;|</a></li>
      </ul>
    `;
    const parser = new RukavychkaParser();

    expect(parser.parseLastPage(html)).toBe(53);
    expect(parser.parseLastPage('<div></div>')).toBe(1);
  });
});
