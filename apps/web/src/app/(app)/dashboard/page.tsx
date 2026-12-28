"use client";

import { Suspense, useMemo } from "react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Notice } from "@/components/ui/Notice";
import { PageTitle } from "@/components/ui/PageTitle";
import { PromoCalendar } from "@/features/promos/components/PromoCalendar";
import { PromoDaySection } from "@/features/promos/components/PromoDaySection";
import type { PromoDay } from "@/features/promos/api";
import { countByDay, type CalendarDay } from "@/features/promos/calendar-days";
import { usePromoCalendar } from "@/features/promos/usePromoCalendar";
import { ChainLogo } from "@/features/stores/components/ChainLogo";
import type { ChainSummary } from "@/features/stores/types";
import { useStoreChains } from "@/features/stores/useStoreChains";
import { useChainFilterStore } from "@/stores/chain-filter-store";
import { cn } from "@/lib/cn";
import { formatCount, formatDay, plural } from "@/lib/format";

const CALENDAR_DAYS = 21;
const BUSIEST_DAYS = 2;
const PROMOS: [string, string, string] = ["акція", "акції", "акцій"];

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
  const days = useMemo(
    () => countByDay(calendar ?? [], CALENDAR_DAYS, storeIds),
    [calendar, storeIds],
  );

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
    <div className="space-y-8">
      <PageTitle>
        {picked && picked.date !== days[0].date ? formatDay(picked.date) : "Сьогодні"}{" "}
        {headline.count === 0
          ? "акції не закінчуються"
          : `${plural(headline.count, ["закінчується", "закінчуються", "закінчуються"])} ${formatCount(headline.count)} ${plural(headline.count, PROMOS)}`}
      </PageTitle>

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
              className={cn("rounded-lg", !isShown && "opacity-35 grayscale")}
            >
              <ChainLogo chain={chain} name={name} size="lg" />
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
        <Link href={pathname} scroll={false} className="inline-flex min-h-11 items-center underline underline-offset-4 hover:text-muted">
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
    <section>
      <h2 className="pb-3 font-display text-xl font-semibold">Усі акції за мережами</h2>
      <ul className="grid sm:grid-cols-2 sm:gap-x-10">
        {chains.map(({ chain, name, storeIds, representativeStoreId }) => {
          const promos = calendar.filter((day) => storeIds.includes(day.storeId));
          const total = countOf(promos);
          const undated = countOf(promos.filter((day) => day.date === null));
          return (
            <li key={chain} className="border-t border-line">
              <Link
                href={`/stores/${representativeStoreId}`}
                className="group flex min-h-14 items-center gap-4 py-2"
              >
                <ChainLogo chain={chain} name={name} />
                <span className="flex-1 text-muted">
                  {undated > 0 &&
                    (undated === total ? "без дати завершення" : `${formatCount(undated)} без дати завершення`)}
                </span>
                <span className="underline-offset-4 group-hover:underline">
                  {formatCount(total)} {plural(total, PROMOS)}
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
