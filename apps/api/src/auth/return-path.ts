const DEFAULT_PATH = '/dashboard';

/**
 * A same-site path to go to after login. "//evil.example" and "/\\evil.example"
 * start with "/" but browsers treat them as another host, so they are refused.
 * So are tabs and newlines: URL parsing drops them, "/\t/evil.example" included.
 */
export function safeReturnPath(value: string | null | undefined): string {
  if (!value || !value.startsWith('/')) return DEFAULT_PATH;
  if (value.startsWith('//') || /[\\\t\r\n]/.test(value)) return DEFAULT_PATH;
  return value;
}
