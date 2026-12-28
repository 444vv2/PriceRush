import { toIsoDay } from "@/lib/format";
import type { PromoDay } from "./api";

export interface CalendarDay {
  date: string;
  count: number;
}

/** The next days starting today, with how many promos end on each. All stores when none are given. */
export function countByDay(calendar: PromoDay[], length: number, storeIds?: string[]): CalendarDay[] {
  const counts = new Map<string, number>();
  for (const { storeId, date, count } of calendar) {
    if (date && (!storeIds || storeIds.includes(storeId))) {
      counts.set(date, (counts.get(date) ?? 0) + count);
    }
  }
  const today = new Date();
  return Array.from({ length }, (_, i) => {
    const date = toIsoDay(new Date(today.getFullYear(), today.getMonth(), today.getDate() + i));
    return { date, count: counts.get(date) ?? 0 };
  });
}
