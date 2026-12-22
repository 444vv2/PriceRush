import { avatarExtension } from './avatar-file';

describe('avatarExtension', () => {
  it('maps raster image types to a fixed extension', () => {
    expect(avatarExtension('image/png')).toBe('.png');
    expect(avatarExtension('image/jpeg')).toBe('.jpg');
  });

  it.each(['image/svg+xml', 'text/html', 'image/x-icon', ''])('refuses %p', (type) => {
    expect(avatarExtension(type)).toBeNull();
  });
});
