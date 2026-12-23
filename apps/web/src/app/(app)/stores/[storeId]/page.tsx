"use client";

import { Suspense, useEffect, useRef, useState } from "react";
import { useParams } from "next/navigation";
import { useStoreDiscounts } from "@/features/stores/useStoreDiscounts";
import { useStoreFacets } from "@/features/stores/useStoreFacets";
import { useStoreFilters } from "@/features/stores/useStoreFilters";
import { DiscountProductCard } from "@/features/stores/components/DiscountProductCard";
import { StoreSideFilters, StoreToolbar } from "@/features/stores/components/StoreFilters";
import { CloseIcon } from "@/components/layout/nav-icons";
import { cn } from "@/lib/cn";

function StoreDiscounts() {
  const params = useParams<{ storeId: string }>();
  const { filter, update, reset, isActive } = useStoreFilters();
  const facets = useStoreFacets(params.storeId);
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
    <div className="space-y-6 p-4 sm:p-6">
      <div className="flex items-center justify-between">
        <h1 className="text-lg font-semibold">Store Discounts</h1>
        <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-xs font-medium text-emerald-700">
          <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-500" />
          Live
        </span>
      </div>

      <div className="grid gap-6 lg:grid-cols-[16rem_1fr]">
        <aside
          role={filtersOpen ? "dialog" : undefined}
          aria-modal={filtersOpen || undefined}
          aria-label="Фільтри"
          className={cn(
            filtersOpen
              ? "fixed inset-0 z-50 flex flex-col bg-white"
              : "hidden",
            "lg:static lg:z-auto lg:block lg:bg-transparent",
          )}
        >
          <div className="flex items-center justify-between border-b border-gray-200 px-4 py-3 lg:hidden">
            <h2 className="text-base font-semibold">Фільтри</h2>
            <button
              type="button"
              onClick={() => setFiltersOpen(false)}
              aria-label="Закрити фільтри"
              className="rounded-md p-2 text-gray-500 hover:bg-gray-50"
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
          <div className="border-t border-gray-200 p-4 lg:hidden">
            <button
              type="button"
              onClick={() => setFiltersOpen(false)}
              className="w-full rounded-lg bg-green-600 py-2.5 text-sm font-medium text-white hover:bg-green-700"
            >
              Показати товари ({total})
            </button>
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

          {error && <p className="text-sm text-red-600">{error}</p>}

          {!error && !isLoading && items.length === 0 && (
            <p className="text-sm text-gray-500">
              {isActive
                ? "Нічого не знайдено за цими фільтрами."
                : "There are no active discounts at the moment."}
            </p>
          )}

          {total > 0 && (
            <p className="text-xs text-gray-400">Знайдено товарів: {total}</p>
          )}

          <div className="grid gap-3 2xl:grid-cols-2" aria-busy={isLoading}>
            {items.map((entry) => (
              <DiscountProductCard key={entry.id} entry={entry} />
            ))}
          </div>

          <div ref={sentinel} className="flex justify-center py-4 text-sm text-gray-400">
            {isLoading && items.length > 0 && "Завантаження…"}
            {!isLoading && hasMore && (
              <button
                type="button"
                onClick={loadMore}
                className="rounded-lg border border-gray-200 px-4 py-2 text-gray-600 hover:border-green-500"
              >
                Показати ще
              </button>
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
    <Suspense fallback={<p className="p-6 text-sm text-gray-500">Loading…</p>}>
      <StoreDiscounts />
    </Suspense>
  );
}
