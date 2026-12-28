import { isDiscounted, isNewOffer, isOutdated, isOver } from './offer-rules';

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

describe('isOver', () => {
  // Already 24 December in Kyiv, still the 23rd in UTC.
  const lateEvening = new Date('2026-12-23T22:30:00Z');

  it.each([
    ['2026-12-23', true],
    ['2026-12-24', false],
    ['2027-01-01', false],
    [undefined, false],
  ])('last day %p -> %p', (validUntil, expected) => {
    expect(isOver(validUntil, lateEvening)).toBe(expected);
  });
});

describe('isOutdated', () => {
  it.each([
    [hoursAgo(12).toISOString(), false],
    [hoursAgo(25).toISOString(), true],
    [undefined, false],
  ])('seen at %p -> %p', (seenAt, expected) => {
    expect(isOutdated(seenAt, now)).toBe(expected);
  });

  it('allows more days when asked', () => {
    expect(isOutdated(hoursAgo(25).toISOString(), now, 7)).toBe(false);
    expect(isOutdated(hoursAgo(8 * 24).toISOString(), now, 7)).toBe(true);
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
