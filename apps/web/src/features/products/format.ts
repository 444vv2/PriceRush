export function formatUpdatedAt(collectedAt: string): string {
  const date = new Date(collectedAt);
  return date.toLocaleTimeString("uk-UA", {
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function calculateSavingsPercent(
  cheapestPrice: number,
  mostExpensivePrice: number,
): number {
  if (mostExpensivePrice <= 0) return 0;
  return Math.round(
    ((mostExpensivePrice - cheapestPrice) / mostExpensivePrice) * 100,
  );
}
