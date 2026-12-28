import { realIsoDate } from './date';

describe('realIsoDate', () => {
  it.each(['2026-11-30', '2028-02-29'])('keeps %s', (iso) => {
    expect(realIsoDate(iso)).toBe(iso);
  });

  it.each(['2026-11-31', '2026-02-29', '2026-13-01', '2026-05-00', '05.01.2026', ''])(
    'refuses %p',
    (iso) => {
      expect(realIsoDate(iso)).toBeNull();
    },
  );
});
