import { isCurrentOffer } from './is-current-offer';

describe('isCurrentOffer', () => {
  // 23:30 UTC on the 22nd is already the 23rd in Kyiv.
  const now = new Date('2026-12-22T23:30:00Z');
  const longAgo = new Date('2026-09-04T21:00:00Z');

  it.each([
    ['2027-01-05', longAgo, null, true],
    ['2026-12-23', longAgo, null, true],
    ['2026-12-22', now, now, false],
    [null, new Date('2026-12-20T00:00:00Z'), null, true],
    [null, longAgo, null, false],
    [null, longAgo, new Date('2026-12-20T00:00:00Z'), true],
  ])(
    'valid until %p, collected %p, last seen %p -> %p',
    (validUntil, collectedAt, lastSeenAt, expected) => {
      expect(isCurrentOffer({ validUntil, collectedAt, lastSeenAt }, now)).toBe(
        expected,
      );
    },
  );
});
