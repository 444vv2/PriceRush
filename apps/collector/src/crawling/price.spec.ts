import { parsePrice } from './price';

describe('parsePrice', () => {
  it.each([
    ['16.90', 16.9],
    ['16,90 грн', 16.9],
    ['34.90 грн.', 34.9],
    ['1 299,00', 1299],
    ['1\u00a0299,00 грн', 1299],
    ['1.234,50', 1234.5],
    ['1,234.50', 1234.5],
    ['1.234', 1234],
    ['1.234.567', 1234567],
    ['1 234 567,89', 1234567.89],
    ['16.9000', 16.9],
    ['42', 42],
  ])('%p -> %p', (text, value) => {
    expect(parsePrice(text)).toBe(value);
  });

  it.each([
    ['16.90 до 20.50', 16.9],
    ['від 16,90 грн до 1 299,00 грн', 16.9],
    ['16.90-20.50', 16.9],
  ])('takes the first price of a range: %p', (text, value) => {
    expect(parsePrice(text)).toBe(value);
  });

  it.each(['', 'грн', null, undefined])('%p is not a price', (text) => {
    expect(parsePrice(text)).toBeNull();
  });
});
