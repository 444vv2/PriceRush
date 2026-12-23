/** Absolute address of a link on a retailer page: "/path", "//host/path" or a full URL. */
export function absoluteUrl(href: string, site: string): string {
  return URL.parse(href, site)?.href ?? site;
}
