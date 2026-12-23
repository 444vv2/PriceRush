"use client";

import { SearchBar } from "@/features/search/components/SearchBar";
import { useStoreChains } from "@/features/stores/useStoreChains";
import { StoreChainCard } from "@/features/stores/components/StoreChainCard";
import { useChainFilterStore } from "@/stores/chain-filter-store";

export default function DashboardPage() {
  const { chains, isLoading, error } = useStoreChains();
  const hiddenChains = useChainFilterStore((state) => state.hiddenChains);
  const visibleChains = chains.filter(
    (chainSummary) => !hiddenChains.includes(chainSummary.chain),
  );

  return (
    <div className="space-y-8 p-4 sm:p-6">
      <SearchBar />

      <section className="space-y-4">
        <h2 className="text-base font-medium">Stores</h2>

        {isLoading && <p className="text-sm text-gray-500">Loading…</p>}
        {error && <p className="text-sm text-red-600">{error}</p>}

        {!isLoading && !error && visibleChains.length === 0 && (
          <p className="text-sm text-gray-500">
            {chains.length === 0
              ? "Stores are not added yet."
              : "All chains are hidden by the filter in the sidebar."}
          </p>
        )}

        {!isLoading && !error && visibleChains.length > 0 && (
          <div className="grid grid-cols-1 gap-4 min-[420px]:grid-cols-2 md:grid-cols-3 xl:grid-cols-4">
            {visibleChains.map((chainSummary) => (
              <StoreChainCard
                key={chainSummary.chain}
                chainSummary={chainSummary}
              />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
