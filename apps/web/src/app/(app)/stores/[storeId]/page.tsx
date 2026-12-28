"use client";

import { Suspense, useEffect, useRef, useState } from "react";
import { useParams } from "next/navigation";
import { useStoreDiscounts } from "@/features/stores/useStoreDiscounts";
import { useStoreFacets } from "@/features/stores/useStoreFacets";
import { useStoreFilters } from "@/features/stores/useStoreFilters";
import { Button } from "@/components/ui/Button";
import { Notice } from "@/components/ui/Notice";
import { PageTitle } from "@/components/ui/PageTitle";
import { PromoRow } from "@/features/promos/components/PromoRow";
import { usePromoCalendar } from "@/features/promos/usePromoCalendar";
import { ChainLogo } from "@/features/stores/components/ChainLogo";
import { useStoreChains } from "@/features/stores/useStoreChains";
import { StoreSideFilters, StoreToolbar } from "@/features/stores/components/StoreFilters";
import { CloseIcon } from "@/components/layout/nav-icons";
import { cn } from "@/lib/cn";
import { formatCount, plural } from "@/lib/format";

function StoreDiscounts() {
  const params = useParams<{ storeId: string }>();
  const { filter, update, reset, isActive } = useStoreFilters();
  const facets = useStoreFacets(params.storeId);
  const { chains } = useStoreChains();
  const chain = chains.find(({ storeIds }) => storeIds.includes(params.storeId));
  const { items, total, isLoading, error, hasMore, loadMore, retry } = useStoreDiscounts(
    params.storeId,
    filter,
    isActive,
  );

  const { calendar } = usePromoCalendar();
  const storeDays = calendar?.filter((day) => day.storeId === params.storeId) ?? [];
  const isUndated = storeDays.length > 0 && storeDays.every((day) => day.date === null);

  // Below lg the side filters open as a full-screen panel.
  const [filtersOpen, setFiltersOpen] = useState(false);
  const filterPanel = useRef<HTMLElement>(null);
  const closeFilters = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (!filtersOpen) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setFiltersOpen(false);
    // Keeps Tab inside the panel. From lg up the close button is hidden and cannot
    // take focus, so there this does nothing.
    const onFocusIn = (e: FocusEvent) => {
      if (!filterPanel.current?.contains(e.target as Node)) closeFilters.current?.focus();
    };
    const opener = document.activeElement as HTMLElement | null;
    closeFilters.current?.focus();
    document.addEventListener("keydown", onKey);
    document.addEventListener("focusin", onFocusIn);
    // Only below lg: turning a tablet may make the panel a column of the page.
    document.body.classList.add("max-lg:overflow-hidden");
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("focusin", onFocusIn);
      opener?.focus();
      document.body.classList.remove("max-lg:overflow-hidden");
    };
  }, [filtersOpen]);

  // Load the next page when the end of the list scrolls into view.
  const sentinel = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const node = sentinel.current;
    if (!node) return;
    const observer = new IntersectionObserver(
      ([entry]) => entry.isIntersecting && loadMore(),
      { rootMargin: "400px" },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [loadMore]);

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
        {chain && <ChainLogo chain={chain.chain} name={chain.name} size="lg" />}
        <PageTitle>{chain ? `Акції в ${chain.name}` : "Акції мережі"}</PageTitle>
      </div>

      <div className="grid gap-10 lg:grid-cols-[16rem_minmax(0,1fr)]">
        <aside
          ref={filterPanel}
          role={filtersOpen ? "dialog" : undefined}
          aria-modal={filtersOpen || undefined}
          aria-label="Фільтри"
          className={cn(
            filtersOpen
              ? "fixed inset-0 z-50 flex flex-col bg-board"
              : "hidden",
            "lg:static lg:z-auto lg:block lg:bg-transparent",
          )}
        >
          <div className="flex items-center justify-between border-b border-line px-4 py-3 lg:hidden">
            <h2 className="font-display text-xl font-semibold">Фільтри</h2>
            <button
              ref={closeFilters}
              type="button"
              onClick={() => setFiltersOpen(false)}
              aria-label="Закрити фільтри"
              className="rounded-lg p-3 text-muted hover:text-ink"
            >
              <CloseIcon className="h-5 w-5" />
            </button>
          </div>
          <div className="flex-1 overflow-y-auto p-4 lg:overflow-visible lg:p-0">
            <StoreSideFilters
              filter={filter}
              update={update}
              facets={facets}
              isActive={isActive}
              reset={reset}
            />
          </div>
          <div className="border-t border-line p-4 lg:hidden">
            <Button onClick={() => setFiltersOpen(false)} className="w-full">
              Показати товари ({formatCount(total)})
            </Button>
          </div>
        </aside>

        <div className="space-y-4">
          <StoreToolbar
            filter={filter}
            update={update}
            chainName={chain?.name}
            onOpenFilters={() => setFiltersOpen(true)}
          />

          {!error && !isLoading && items.length === 0 && (
            <Notice>
              {isActive
                ? "Нічого не знайдено за цими фільтрами."
                : "Зараз у цій мережі немає акцій."}
            </Notice>
          )}

          {total > 0 && (
            <p className="text-muted">
              {formatCount(total)} {plural(total, ["товар", "товари", "товарів"])}
              {isUndated && ", дату завершення мережа не вказує"}
            </p>
          )}

          {items.length > 0 && (
            <ul
              aria-busy={isLoading}
            >
              {items.map((entry) => (
                <PromoRow key={entry.id} entry={entry} showChain={false} />
              ))}
            </ul>
          )}

          {error && (
            <div className="flex flex-wrap items-center gap-x-4">
              <Notice isError>{error}</Notice>
              <Button variant="outline" onClick={retry}>
                Спробувати ще раз
              </Button>
            </div>
          )}

          <div ref={sentinel} className="flex justify-center py-4 text-muted">
            {isLoading && "Завантаження…"}
            {!isLoading && hasMore && (
              <Button variant="outline" onClick={loadMore}>
                Показати ще
              </Button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

// useSearchParams needs a Suspense boundary in the App Router.
export default function StoreDiscountsPage() {
  return (
    <Suspense fallback={<Notice>Завантаження…</Notice>}>
      <StoreDiscounts />
    </Suspense>
  );
}
