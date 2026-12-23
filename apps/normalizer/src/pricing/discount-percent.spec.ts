import { discountPercent } from './discount-percent';

describe('discountPercent', () => {
  it('rounds the drop to whole percent', () => {
    expect(discountPercent('74.99', '99.99')).toBe('25');
    expect(discountPercent('24.90', '55.90')).toBe('55');
  });

  it('is null without an old price or when the price did not drop', () => {
    expect(discountPercent('29.99', undefined)).toBeNull();
    expect(discountPercent('29.99', '29.99')).toBeNull();
    expect(discountPercent('35.00', '30.00')).toBeNull();
  });
});
