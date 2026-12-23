"use client";

import { useParams } from "next/navigation";
import { usePriceComparison } from "@/features/products/usePriceComparison";
import { ProductHero } from "@/features/products/components/ProductHero";
import { PriceComparisonGrid } from "@/features/products/components/PriceComparisonGrid";
import { PriceHistoryChart } from "@/features/products/components/PriceHistoryChart";
import { useChainFilterStore } from "@/stores/chain-filter-store";

export default function ProductPage() {
  const params = useParams<{ productId: string }>();
  const { prices, isLoading, error, lastUpdatedStoreId } = usePriceComparison(params.productId);
  const hiddenChains = useChainFilterStore((state) => state.hiddenChains);

  if (isLoading) {
    return <p className="p-6 text-sm text-gray-500">Loading…</p>;
  }

  if (error) {
    return <p className="p-6 text-sm text-red-600">{error}</p>;
  }

  if (prices.length === 0) {
    return (
      <p className="p-6 text-sm text-gray-500">
        There are no current prices for this product.
      </p>
    );
  }

  const visiblePrices = [...prices]
    .filter((entry) => !hiddenChains.includes(entry.store.chain))
    .sort((a, b) => Number(a.price) - Number(b.price));

  return (
    <div className="space-y-8 p-4 sm:p-6">
      <ProductHero product={prices[0].product} visiblePrices={visiblePrices} />

      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-medium">Price Comparison in Stores</h2>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-xs font-medium text-emerald-700">
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-500" />
            Live
          </span>
        </div>

        {visiblePrices.length === 0 ? (
          <p className="text-sm text-gray-500">
            All stores with prices for this product are hidden by the network filter.
          </p>
        ) : (
          <PriceComparisonGrid
            prices={visiblePrices}
            lastUpdatedStoreId={lastUpdatedStoreId}
          />
        )}
      </section>


      <PriceHistoryChart productId={params.productId} />
    </div>
  );
}
