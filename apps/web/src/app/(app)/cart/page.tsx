"use client";

import { useCart } from "@/features/cart/useCart";
import { useCartPrices } from "@/features/cart/useCartPrices";
import { StoreSummaryCard } from "@/features/cart/components/StoreSummaryCard";
import { useChainFilterStore } from "@/stores/chain-filter-store";

export default function CartPage() {
  const { items, isLoading: isCartLoading, error: cartError } = useCart();
  const {
    summaries,
    isLoading: isPricesLoading,
    error: pricesError,
  } = useCartPrices(items);
  const hiddenChains = useChainFilterStore((state) => state.hiddenChains);

  const isLoading = isCartLoading || isPricesLoading;
  const error = cartError ?? pricesError;
  const visibleSummaries = summaries.filter(
    (summary) => !hiddenChains.includes(summary.storeChain),
  );

  if (isLoading) {
    return <p className="p-6 text-sm text-gray-500">Loading...</p>;
  }

  if (error) {
    return <p className="p-6 text-sm text-red-600">{error}</p>;
  }

  if (items.length === 0) {
    return <p className="p-6 text-sm text-gray-500">Your cart is empty.</p>;
  }

  return (
    <div className="space-y-6 p-4 sm:p-6">
      <h1 className="text-lg font-semibold">Cart — Store Summary</h1>

      {visibleSummaries.length === 0 ? (
        <p className="text-sm text-gray-500">
          All chains with your products are hidden by the filter in the sidebar.
        </p>
      ) : (
        <div className="grid grid-cols-1 gap-4 min-[420px]:grid-cols-2 md:grid-cols-3 xl:grid-cols-4">
          {visibleSummaries.map((summary, index) => (
            <StoreSummaryCard
              key={summary.storeId}
              summary={summary}
              isCheapest={index === 0}
            />
          ))}
        </div>
      )}
    </div>
  );
}
