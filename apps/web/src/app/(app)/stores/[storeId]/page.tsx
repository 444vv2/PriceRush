"use client";

import { Suspense } from "react";
import { useParams } from "next/navigation";
import { useStoreDiscounts } from "@/features/stores/useStoreDiscounts";
import { useStoreFacets } from "@/features/stores/useStoreFacets";
import { useStoreFilters } from "@/features/stores/useStoreFilters";
import { DiscountProductCard } from "@/features/stores/components/DiscountProductCard";
import { StoreSideFilters, StoreToolbar } from "@/features/stores/components/StoreFilters";

function StoreDiscounts() {
  const params = useParams<{ storeId: string }>();
  const { filter, update, reset, isActive } = useStoreFilters();
  const facets = useStoreFacets(params.storeId);
  const {
    items,
    total,
    page,
    pageSize,
    isLoading,
    error,
    goToNextPage,
    goToPreviousPage,
  } = useStoreDiscounts(params.storeId, filter, isActive);

  return (
    <div className="space-y-6 p-6">
      <div className="flex items-center justify-between">
        <h1 className="text-lg font-semibold">Store Discounts</h1>
        <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-xs font-medium text-emerald-700">
          <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-500" />
          Live
        </span>
      </div>

      <div className="grid gap-6 lg:grid-cols-[16rem_1fr]">
        <aside className="order-2 lg:order-1">
          <StoreSideFilters
            filter={filter}
            update={update}
            facets={facets}
            isActive={isActive}
            reset={reset}
          />
        </aside>

        <div className="order-1 space-y-4 lg:order-2">
          <StoreToolbar filter={filter} update={update} facets={facets} />

          {error && <p className="text-sm text-red-600">{error}</p>}

          {!error && !isLoading && items.length === 0 && (
            <p className="text-sm text-gray-500">
              {isActive
                ? "Нічого не знайдено за цими фільтрами."
                : "There are no active discounts at the moment."}
            </p>
          )}

          <div
            className={`grid gap-3 2xl:grid-cols-2 ${isLoading ? "opacity-50" : ""}`}
            aria-busy={isLoading}
          >
            {items.map((entry) => (
              <DiscountProductCard key={entry.id} entry={entry} />
            ))}
          </div>

          <div className="flex items-center justify-between text-sm">
            <button
              type="button"
              onClick={goToPreviousPage}
              disabled={page === 1}
              className="text-gray-500 disabled:opacity-30"
            >
              ← Back
            </button>
            <span className="text-gray-400">Total: {total}</span>
            <button
              type="button"
              onClick={goToNextPage}
              disabled={page * pageSize >= total}
              className="text-gray-500 disabled:opacity-30"
            >
              Next →
            </button>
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
