import { mkdtempSync, writeFileSync } from 'fs';
import { tmpdir } from 'os';
import { join } from 'path';
import { avatarExtension, isImageFile } from './avatar-file';

describe('isImageFile', () => {
  it.each([
    ['JPEG', '\xff\xd8\xff\xe0\x00\x10JFIF', true],
    ['PNG', '\x89PNG\r\n\x1a\n\x00\x00\x00\r', true],
    ['GIF', 'GIF89a\x01\x00', true],
    ['WebP', 'RIFF\x0a\x0d\x00\x00WEBPVP8 ', true],
    ['HTML', '<!doctype html>', false],
    ['SVG', '<svg xmlns="x">', false],
    ['another RIFF file', 'RIFF\x0a\x0d\x00\x00WAVEfmt ', false],
    ['an empty file', '', false],
  ])('%s', async (_name, content, expected) => {
    const path = join(mkdtempSync(join(tmpdir(), 'avatar-')), 'file');
    writeFileSync(path, content, 'latin1');
    await expect(isImageFile(path)).resolves.toBe(expected);
  });
});

describe('avatarExtension', () => {
  it('maps raster image types to a fixed extension', () => {
    expect(avatarExtension('image/png')).toBe('.png');
    expect(avatarExtension('image/jpeg')).toBe('.jpg');
  });

  it.each(['image/svg+xml', 'text/html', 'image/x-icon', ''])('refuses %p', (type) => {
    expect(avatarExtension(type)).toBeNull();
  });
});
