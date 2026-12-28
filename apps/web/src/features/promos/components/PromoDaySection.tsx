"use client";

import { Button } from "@/components/ui/Button";
import { Notice } from "@/components/ui/Notice";
import { cn } from "@/lib/cn";
import { daysUntil, formatCount, formatDay, formatDaysLeft } from "@/lib/format";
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

  const isToday = daysUntil(date) === 0;

  return (
    <section>
      <div className="flex min-h-11 items-baseline gap-3 pb-1">
        <h2 className="font-display text-xl font-semibold">
          {isToday ? `Сьогодні, ${formatDay(date)}` : `До ${formatDay(date)}`}
        </h2>
        <span className={cn("flex-1", isToday ? "text-accent" : "text-muted")}>{formatDaysLeft(date)}</span>
        {onShowAll && count > PREVIEW_ROWS && (
          <button
            type="button"
            onClick={onShowAll}
            aria-label={`Усі ${formatCount(count)} акцій до ${formatDay(date)}`}
            className="min-h-11 whitespace-nowrap underline underline-offset-4 hover:text-muted"
          >
            Усі {formatCount(count)}
          </button>
        )}
      </div>

      <ul aria-busy={isLoading}>
        {items.map((entry) => (
          <PromoRow key={entry.id} entry={entry} showTerm={false} />
        ))}
      </ul>

      {(isLoading || error) && (
        <div className="border-t border-line">
          <Notice isError={Boolean(error)}>{error ?? "Завантаження…"}</Notice>
        </div>
      )}
      {(error || (!onShowAll && !isLoading && hasMore)) && (
        <div className="border-t border-line pt-4">
          <Button variant="outline" onClick={loadMore}>
            {error ? "Спробувати ще раз" : "Показати ще"}
          </Button>
        </div>
      )}
    </section>
  );
}
