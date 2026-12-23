import { absoluteUrl } from './url';

describe('absoluteUrl', () => {
  it.each([
    ['/product/sik', 'https://shop.ua/product/sik'],
    ['//www.shop.ua/product/sik', 'https://www.shop.ua/product/sik'],
    ['https://shop.ua/product/sik', 'https://shop.ua/product/sik'],
    ['http://', 'https://shop.ua'],
  ])('%p -> %p', (href, url) => {
    expect(absoluteUrl(href, 'https://shop.ua')).toBe(url);
  });
});
