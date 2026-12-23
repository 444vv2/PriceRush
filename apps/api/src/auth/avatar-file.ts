import { open } from 'fs/promises';

/**
 * Image types accepted for avatars, with the extension the file is saved
 * under. The extension comes from this list, never from the client's file
 * name, so an SVG or HTML file cannot be stored under a renderable name.
 */
const AVATAR_EXTENSIONS: Record<string, string> = {
  'image/jpeg': '.jpg',
  'image/png': '.png',
  'image/webp': '.webp',
  'image/gif': '.gif',
};

export function avatarExtension(mimetype: string): string | null {
  return AVATAR_EXTENSIONS[mimetype] ?? null;
}

// JPEG, PNG, GIF, WebP ("RIFF", 4 size bytes, "WEBP").
const IMAGE_SIGNATURES = [
  /^\xff\xd8\xff/,
  /^\x89PNG\r\n\x1a\n/,
  /^GIF8[79]a/,
  /^RIFF[\s\S]{4}WEBP/,
];

/**
 * Whether the file starts like one of the accepted images. The declared type
 * comes from the client, so any bytes can be sent as "image/png".
 */
export async function isImageFile(path: string): Promise<boolean> {
  const file = await open(path);
  try {
    const { buffer, bytesRead } = await file.read(Buffer.alloc(12), 0, 12, 0);
    const start = buffer.toString('latin1', 0, bytesRead);
    return IMAGE_SIGNATURES.some((signature) => signature.test(start));
  } finally {
    await file.close();
  }
}
