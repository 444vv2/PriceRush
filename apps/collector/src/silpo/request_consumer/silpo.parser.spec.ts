// silpo.parser.spec.ts
import { SilpoParser } from './silpo.parser';

describe('SilpoParser', () => {
  const html = `
    <silpo-products-list-item class="ng-star-inserted">
      <div class="products-list__item">
        <shop-silpo-common-product-card data-contentready="true">
          <article class="product-card ng-star-inserted">
            <div class="product-card__top-inner">
              <a class="product-card__link" href="/product/svynnyi-fermerskyi-bytok-bez-kistky-okholodzhenyi-891179">
                <img class="product-card__product-img" src="https://images.silpo.ua/v2/products/300x300/webp/49671103-aeee-4d95-b216-c5d2bad21d4c.png">
              </a>
            </div>
            <div class="product-card__body">
              <a class="product-card__link" href="/product/svynnyi-fermerskyi-bytok-bez-kistky-okholodzhenyi-891179">
                <div class="product-card-price">
                  <div class="product-card-price__displayPrice ng-star-inserted"> 24.02 грн </div>
                  <div class="product-card-price__old ng-star-inserted">
                    <div class="product-card-price__displayOldPrice"> 29.29 грн </div>
                    <div class="product-card-price__sale">- 18%</div>
                  </div>
                </div>
                <h3 class="product-card__title"> Свинний фермерський биток без кістки охолоджений </h3>
                <div class="ft-flex ft-justify-between ft-items-center ft-mt-8">
                  <div class="ft-typo-14-semibold xl:ft-typo-16-semibold"><span>100г</span></div>
                </div>
              </a>
            </div>
          </article>
        </shop-silpo-common-product-card>
      </div>
    </silpo-products-list-item>
  `;

  it('parses a discounted product', () => {
    const [product] = new SilpoParser().parse(html);

    expect(product).toEqual({
      externalId: '891179',
      title: 'Свинний фермерський биток без кістки охолоджений',
      weight: '100г',
      price: 24.02,
      oldPrice: 29.29,
      discountPercent: 18,
      imageUrl:
        'https://images.silpo.ua/v2/products/300x300/webp/49671103-aeee-4d95-b216-c5d2bad21d4c.png',
      url: 'https://silpo.ua/product/svynnyi-fermerskyi-bytok-bez-kistky-okholodzhenyi-891179',
    });
  });

  it('parses a product without an image gracefully', () => {
    const htmlNoImg = html.replace(
      '<img class="product-card__product-img" src="https://images.silpo.ua/v2/products/300x300/webp/49671103-aeee-4d95-b216-c5d2bad21d4c.png">',
      '',
    );
    const [product] = new SilpoParser().parse(htmlNoImg);
    expect(product.imageUrl).toBeNull();
  });

  it('returns empty array when no product cards present', () => {
    expect(new SilpoParser().parse('<div></div>')).toEqual([]);
  });

  it('reads the id from links with a trailing slash or query string', () => {
    const card = (href: string) => `
      <article class="product-card">
        <a class="product-card__link" href="${href}"></a>
        <div class="product-card__title">Масло Ферма 82%</div>
        <div class="product-card-price__displayPrice">69.99 грн</div>
      </article>`;
    const products = new SilpoParser().parse(
      card('/product/maslo-ferma-739881/') + card('/product/maslo-ferma-739882?from=offers'),
    );

    expect(products.map((p) => p.externalId)).toEqual(['739881', '739882']);
  });
});

