"use client";

import { useParams } from "next/navigation";
import { useStoreDiscounts } from "@/features/stores/useStoreDiscounts";
import { DiscountProductCard } from "@/features/stores/components/DiscountProductCard";

export default function StoreDiscountsPage() {
  const params = useParams<{ storeId: string }>();
  const {
    items,
    total,
    page,
    pageSize,
    isLoading,
    error,
    goToNextPage,
    goToPreviousPage,
  } = useStoreDiscounts(params.storeId);

  if (isLoading) {
    return <p className="p-6 text-sm text-gray-500">Loading…</p>;
  }

  if (error) {
    return <p className="p-6 text-sm text-red-600">{error}</p>;
  }

  return (
    <div className="space-y-6 p-6">
      <div className="flex items-center justify-between">
        <h1 className="text-lg font-semibold">Store Discounts</h1>
        <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-xs font-medium text-emerald-700">
          <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-500" />
          Live
        </span>
      </div>


      {items.length === 0 ? (
        <p className="text-sm text-gray-500">There are no active discounts at the moment.</p>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2">
          {items.map((entry) => (
            <DiscountProductCard key={entry.id} entry={entry} />
          ))}
        </div>
      )}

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
  );
}
