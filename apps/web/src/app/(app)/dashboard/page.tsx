"use client";

import { Suspense, useMemo } from "react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Notice } from "@/components/ui/Notice";
import { PromoCalendar, type CalendarDay } from "@/features/promos/components/PromoCalendar";
import { PromoDaySection } from "@/features/promos/components/PromoDaySection";
import type { PromoDay } from "@/features/promos/api";
import { usePromoCalendar } from "@/features/promos/usePromoCalendar";
import { ChainLogo } from "@/features/stores/components/ChainLogo";
import type { ChainSummary } from "@/features/stores/types";
import { useStoreChains } from "@/features/stores/useStoreChains";
import { useChainFilterStore } from "@/stores/chain-filter-store";
import { cn } from "@/lib/cn";
import { formatCount, formatDay, plural, toIsoDay } from "@/lib/format";

const CALENDAR_DAYS = 21;
const BUSIEST_DAYS = 2;
const PROMOS: [string, string, string] = ["акція", "акції", "акцій"];

function nextDays(count: number) {
  const today = new Date();
  return Array.from({ length: count }, (_, i) =>
    toIsoDay(new Date(today.getFullYear(), today.getMonth(), today.getDate() + i)),
  );
}

/** What the board shows before a day is picked: the nearest day and the busiest ones. */
function previewDays(days: CalendarDay[]) {
  const [first, ...rest] = days.filter((day) => day.count > 0);
  if (!first) return [];
  const busiest = rest.sort((a, b) => b.count - a.count).slice(0, BUSIEST_DAYS);
  return [first, ...busiest].sort((a, b) => a.date.localeCompare(b.date));
}

function Board() {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const { calendar, error: calendarError } = usePromoCalendar();
  const { chains, isLoading, error: chainsError } = useStoreChains();
  const hiddenChains = useChainFilterStore((state) => state.hiddenChains);
  const toggleChain = useChainFilterStore((state) => state.toggleChain);

  const storeIds = useMemo(
    () =>
      chains
        .filter((chain) => !hiddenChains.includes(chain.chain))
        .flatMap((chain) => chain.storeIds),
    [chains, hiddenChains],
  );
  const days = useMemo(() => {
    const counts = new Map<string, number>();
    for (const { storeId, date, count } of calendar ?? []) {
      if (date && storeIds.includes(storeId)) counts.set(date, (counts.get(date) ?? 0) + count);
    }
    return nextDays(CALENDAR_DAYS).map((date) => ({ date, count: counts.get(date) ?? 0 }));
  }, [calendar, storeIds]);

  const error = calendarError ?? chainsError;
  if (error) return <Notice isError>{error}</Notice>;
  if (!calendar || isLoading) return <Notice>Завантаження…</Notice>;

  // The picked day lives in the URL, so the back button returns to the whole board.
  const picked = days.find((day) => day.date === params.get("day") && day.count > 0);
  const headline = picked ?? days[0];
  const shownDays = picked ? [picked] : previewDays(days);
  const selectDay = (date: string) =>
    router.push(date === picked?.date ? pathname : `${pathname}?day=${date}`, { scroll: false });

  return (
    <div className="space-y-5">
      <h1 className="font-display text-[34px] leading-[1.05] font-bold text-balance sm:text-5xl">
        {picked && picked.date !== days[0].date ? formatDay(picked.date) : "Сьогодні"}{" "}
        {headline.count === 0
          ? "акції не закінчуються"
          : `${plural(headline.count, ["закінчується", "закінчуються", "закінчуються"])} ${formatCount(headline.count)} ${plural(headline.count, PROMOS)}`}
      </h1>

      <PromoCalendar days={days} selected={picked?.date ?? null} onSelect={selectDay} />

      <div role="group" aria-label="Показувати мережі" className="flex flex-wrap items-center gap-2">
        {chains.map(({ chain, name }) => {
          const isShown = !hiddenChains.includes(chain);
          return (
            <button
              key={chain}
              type="button"
              aria-pressed={isShown}
              title={isShown ? `Сховати: ${name}` : `Показати: ${name}`}
              onClick={() => toggleChain(chain)}
              className={cn("rounded-[10px]", !isShown && "opacity-35 grayscale")}
            >
              <ChainLogo chain={chain} name={name} className="h-11 w-23 sm:h-12 sm:w-26" />
            </button>
          );
        })}
      </div>

      {shownDays.length === 0 && (
        <Notice>
          {storeIds.length === 0
            ? "Усі мережі сховано. Натисніть на логотип, щоб повернути мережу."
            : "Акцій із датою завершення зараз немає."}
        </Notice>
      )}
      {picked && (
        <Link href={pathname} scroll={false} className="inline-flex min-h-11 items-center underline underline-offset-4 hover:text-accent">
          Усе табло
        </Link>
      )}
      {shownDays.map(({ date, count }) => (
        <PromoDaySection
          key={`${date}|${Boolean(picked)}|${storeIds.join()}`}
          date={date}
          count={count}
          storeIds={storeIds}
          onShowAll={picked ? undefined : () => selectDay(date)}
        />
      ))}

      <ChainTotals chains={chains} calendar={calendar} />
    </div>
  );
}

/** Way to every promo of a chain, including the ones with no end date. */
function ChainTotals({ chains, calendar }: { chains: ChainSummary[]; calendar: PromoDay[] }) {
  const countOf = (days: PromoDay[]) => days.reduce((sum, day) => sum + day.count, 0);

  return (
    <section className="overflow-hidden rounded-[14px] bg-panel">
      <h2 className="px-4 py-3 font-display text-2xl font-semibold lg:px-5">Усі акції за мережами</h2>
      <ul className="grid sm:grid-cols-2">
        {chains.map(({ chain, name, storeIds, representativeStoreId }) => {
          const promos = calendar.filter((day) => storeIds.includes(day.storeId));
          const total = countOf(promos);
          const undated = countOf(promos.filter((day) => day.date === null));
          return (
            <li key={chain} className="border-t border-line">
              <Link
                href={`/stores/${representativeStoreId}`}
                className="flex min-h-16 items-center gap-4 px-4 py-2.5 hover:bg-line/40 lg:px-5"
              >
                <ChainLogo chain={chain} name={name} className="h-10 w-24" />
                <span>
                  {formatCount(total)} {plural(total, PROMOS)}
                  {undated > 0 && (
                    <span className="block text-sm text-muted">
                      {undated === total ? "без дати завершення" : `${formatCount(undated)} без дати завершення`}
                    </span>
                  )}
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

// useSearchParams needs a Suspense boundary in the App Router.
export default function DashboardPage() {
  return (
    <Suspense fallback={<Notice>Завантаження…</Notice>}>
      <Board />
    </Suspense>
  );
}
