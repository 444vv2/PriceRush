"use client";

import { Suspense, useEffect, useRef, useState } from "react";
import { useParams } from "next/navigation";
import { useStoreDiscounts } from "@/features/stores/useStoreDiscounts";
import { useStoreFacets } from "@/features/stores/useStoreFacets";
import { useStoreFilters } from "@/features/stores/useStoreFilters";
import { Button } from "@/components/ui/Button";
import { Notice } from "@/components/ui/Notice";
import { PromoRow } from "@/features/promos/components/PromoRow";
import { ChainLogo } from "@/features/stores/components/ChainLogo";
import { useStoreChains } from "@/features/stores/useStoreChains";
import { StoreSideFilters, StoreToolbar } from "@/features/stores/components/StoreFilters";
import { CloseIcon } from "@/components/layout/nav-icons";
import { cn } from "@/lib/cn";
import { formatCount } from "@/lib/format";

function StoreDiscounts() {
  const params = useParams<{ storeId: string }>();
  const { filter, update, reset, isActive } = useStoreFilters();
  const facets = useStoreFacets(params.storeId);
  const { chains } = useStoreChains();
  const chain = chains.find(({ storeIds }) => storeIds.includes(params.storeId));
  const { items, total, isLoading, error, hasMore, loadMore } = useStoreDiscounts(
    params.storeId,
    filter,
    isActive,
  );

  // Below lg the side filters open as a full-screen panel.
  const [filtersOpen, setFiltersOpen] = useState(false);
  useEffect(() => {
    if (!filtersOpen) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setFiltersOpen(false);
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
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
    <div className="space-y-6">
      <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
        {chain && <ChainLogo chain={chain.chain} name={chain.name} className="h-14 w-32" />}
        <h1 className="font-display text-[38px] leading-none font-bold sm:text-5xl">
          {chain ? `Акції в ${chain.name}` : "Акції мережі"}
        </h1>
      </div>

      <div className="grid gap-6 lg:grid-cols-[16rem_1fr]">
        <aside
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
            <h2 className="text-base font-semibold">Фільтри</h2>
            <button
              type="button"
              onClick={() => setFiltersOpen(false)}
              aria-label="Закрити фільтри"
              className="rounded-md p-2 text-muted hover:bg-line/50"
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

        {/* min-w-0: the scrollable chip row must not widen the grid column. */}
        <div className="min-w-0 space-y-4">
          <StoreToolbar
            filter={filter}
            update={update}
            facets={facets}
            onOpenFilters={() => setFiltersOpen(true)}
          />

          {error && <Notice isError>{error}</Notice>}

          {!error && !isLoading && items.length === 0 && (
            <Notice>
              {isActive
                ? "Нічого не знайдено за цими фільтрами."
                : "Зараз у цій мережі немає акцій."}
            </Notice>
          )}

          {total > 0 && <p className="text-muted">Знайдено товарів: {formatCount(total)}</p>}

          {items.length > 0 && (
            <ul
              className="-mx-4 overflow-hidden bg-panel sm:mx-0 sm:rounded-[14px]"
              aria-busy={isLoading}
            >
              {items.map((entry) => (
                <PromoRow key={entry.id} entry={entry} showChain={false} />
              ))}
            </ul>
          )}

          <div ref={sentinel} className="flex justify-center py-4 text-muted">
            {isLoading && items.length > 0 && "Завантаження…"}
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
