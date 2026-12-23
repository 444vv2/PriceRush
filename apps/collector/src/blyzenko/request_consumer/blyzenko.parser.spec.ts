// blyzenko.parser.spec.ts
import { BlyzenkoParser } from './blyzenko.parser';

describe('BlyzenkoParser', () => {
  const html = `
    <div id="sales"><div><ul>
      <li class="sale-item">
        <div class="sale-item-inner row">
          <div class="col content">
            <div class="time"> з <time datetime="27/08/2026">27.08</time> до <time datetime="02/09/2026">02.09</time></div>
            <h3 class="title">Печиво</h3>
            <p class="text">ТМ "ЯРИЧ", Марія, класична, 160 г, з кальцієм</p>
          </div>
          <div class="col">
            <div class="price-wrap">
              <p class="price">
                <span class="sale-price">16.99</span>
                <span class="discount">-37%</span>
                <span class="default-price">26.99</span>
              </p>
            </div>
          </div>
          <div class="sale-item-footer"><a href="/mobilnyj-zastosunok-blyzenko" class="btn">Купити онлайн</a></div>
        </div>
      </li>
    </ul></div></div>
  `;

  it('parses a single sale item', () => {
    const [product] = new BlyzenkoParser().parse(html);

    expect(product.title).toBe('Печиво');
    expect(product.description).toContain('ЯРИЧ');
    expect(product.price).toBe(16.99);
    expect(product.oldPrice).toBe(26.99);
    expect(product.discountPercent).toBe(37);
    expect(product.externalId).toHaveLength(16);
  });

  it('generates the same externalId for identical title+description', () => {
    const [a] = new BlyzenkoParser().parse(html);
    const [b] = new BlyzenkoParser().parse(html);
    expect(a.externalId).toBe(b.externalId);
  });

  it('returns empty array when there are no sale items', () => {
    expect(
      new BlyzenkoParser().parse('<div id="sales"><ul></ul></div>'),
    ).toEqual([]);
  });
});
