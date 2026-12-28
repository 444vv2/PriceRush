const KEEP_MS = 15 * 60_000;

const kept = new Map<string, { value: unknown; until: number }>();

/**
 * Remembers what a page has loaded. Back then shows it at once, and the browser
 * can return to the same place in the list. Lives until the page is reloaded.
 */
export function keep(key: string, value: unknown): void {
  const now = Date.now();
  for (const [oldKey, { until }] of kept) if (until < now) kept.delete(oldKey);
  kept.set(key, { value, until: now + KEEP_MS });
}

export function getKept<T>(key: string): T | null {
  const entry = kept.get(key);
  return entry && entry.until > Date.now() ? (entry.value as T) : null;
}
