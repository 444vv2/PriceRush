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
