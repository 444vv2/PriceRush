import { isDiscounted, isNewOffer } from './offer-rules';

const now = new Date('2026-12-23T12:00:00Z');
const hoursAgo = (h: number) => new Date(now.getTime() - h * 60 * 60 * 1000);

describe('isDiscounted', () => {
  it.each([
    ['157.90', '289.90', true],
    ['9.50', '10.00', true],
    ['50', undefined, false],
    ['50', '50', false],
    ['50', '40', false],
  ])('price %p, regular %p -> %p', (price, oldPrice, expected) => {
    expect(isDiscounted(price, oldPrice)).toBe(expected);
  });
});

describe('isNewOffer', () => {
  const last = { price: '41.80', lastSeenAt: hoursAgo(12) };

  it('is new when nothing was sent before', () => {
    expect(isNewOffer('41.80', { price: null, lastSeenAt: null }, now)).toBe(
      true,
    );
  });

  it('stays silent about the same or a higher price', () => {
    expect(isNewOffer('41.80', last, now)).toBe(false);
    expect(isNewOffer('42.90', last, now)).toBe(false);
  });

  it('is new when cheaper, comparing numbers rather than text', () => {
    expect(isNewOffer('26.00', last, now)).toBe(true);
    expect(isNewOffer('9.90', last, now)).toBe(true);
  });

  it('is new again after the promo was gone for a few days', () => {
    expect(
      isNewOffer('41.80', { ...last, lastSeenAt: hoursAgo(73) }, now),
    ).toBe(true);
  });
});
