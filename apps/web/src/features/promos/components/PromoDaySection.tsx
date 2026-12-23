"use client";

import { Button } from "@/components/ui/Button";
import { Notice } from "@/components/ui/Notice";
import { daysUntil, formatCount, formatDay } from "@/lib/format";
import { usePromosEndingOn } from "../usePromosEndingOn";
import { PromoRow } from "./PromoRow";

const PREVIEW_ROWS = 4;
const PAGE_SIZE = 20;

interface PromoDaySectionProps {
  date: string;
  count: number;
  storeIds: string[];
  /** Given for a preview: a few rows and a link to the whole day. */
  onShowAll?: () => void;
}

export function PromoDaySection({ date, count, storeIds, onShowAll }: PromoDaySectionProps) {
  const { items, error, isLoading, hasMore, loadMore } = usePromosEndingOn(
    date,
    storeIds,
    onShowAll ? PREVIEW_ROWS : PAGE_SIZE,
  );

  return (
    <section className="overflow-hidden rounded-[14px] bg-panel">
      <div className="flex items-center justify-between gap-3 px-4 py-3 lg:px-5">
        <h2 className="font-display text-2xl font-semibold">
          {daysUntil(date) === 0 ? `Сьогодні, ${formatDay(date)}` : `До ${formatDay(date)}`}
        </h2>
        {onShowAll && count > PREVIEW_ROWS && (
          <button
            type="button"
            onClick={onShowAll}
            aria-label={`Усі ${formatCount(count)} акцій до ${formatDay(date)}`}
            className="min-h-11 whitespace-nowrap underline underline-offset-4 hover:text-accent"
          >
            Усі {formatCount(count)}
          </button>
        )}
      </div>

      <ul aria-busy={isLoading}>
        {items.map((entry) => (
          <PromoRow key={entry.id} entry={entry} />
        ))}
      </ul>

      {(isLoading || error) && (
        <div className="border-t border-line px-5">
          <Notice isError={Boolean(error)}>{error ?? "Завантаження…"}</Notice>
        </div>
      )}
      {!onShowAll && !isLoading && hasMore && (
        <div className="border-t border-line p-4">
          <Button variant="outline" onClick={loadMore}>
            Показати ще
          </Button>
        </div>
      )}
    </section>
  );
}
