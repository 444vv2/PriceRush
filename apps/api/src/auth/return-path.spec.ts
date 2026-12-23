import { safeReturnPath } from './return-path';

describe('safeReturnPath', () => {
  it('keeps same-site paths', () => {
    expect(safeReturnPath('/stores/123?types=dairy_eggs')).toBe('/stores/123?types=dairy_eggs');
  });

  it.each([
    '//evil.example',
    '/\\evil.example',
    '/\t/evil.example',
    '/\n/evil.example',
    '/\r/evil.example',
    'https://evil.example',
    '',
    null,
    undefined,
  ])(
    'falls back to the dashboard for %p',
    (value) => {
      expect(safeReturnPath(value)).toBe('/dashboard');
    },
  );
});
