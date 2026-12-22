const DEFAULT_PATH = '/dashboard';

/**
 * A same-site path to go to after login. "//evil.example" and "/\\evil.example"
 * start with "/" but browsers treat them as another host, so they are refused.
 */
export function safeReturnPath(value: string | null | undefined): string {
  if (!value || !value.startsWith('/')) return DEFAULT_PATH;
  if (value.startsWith('//') || value.includes('\\')) return DEFAULT_PATH;
  return value;
}
