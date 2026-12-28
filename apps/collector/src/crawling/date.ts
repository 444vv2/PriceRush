/** The date itself, or null when the calendar has no such day ("2026-11-31"): Postgres refuses it. */
export function realIsoDate(iso: string): string | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(iso)) return null;
  const date = new Date(`${iso}T00:00:00Z`);
  return !isNaN(date.getTime()) && date.toISOString().startsWith(iso) ? iso : null;
}
