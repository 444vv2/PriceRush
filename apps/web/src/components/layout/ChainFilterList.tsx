"use client";

import { useStoreChains } from "@/features/stores/useStoreChains";
import { useChainFilterStore } from "@/stores/chain-filter-store";

export function ChainFilterList() {
  const { chains, isLoading } = useStoreChains();
  const hiddenChains = useChainFilterStore((state) => state.hiddenChains);
  const toggleChain = useChainFilterStore((state) => state.toggleChain);

  if (isLoading || chains.length === 0) {
    return null;
  }

  return (
    <div className="mt-8 border-t border-gray-100 pt-4">
      <p className="px-3 text-xs font-medium uppercase tracking-wide text-gray-400">
        Мережі
      </p>
      <ul className="mt-2 flex flex-col gap-1">
        {chains.map((chainSummary) => (
          <ChainFilterItem
            key={chainSummary.chain}
            chain={chainSummary.chain}
            isVisible={!hiddenChains.includes(chainSummary.chain)}
            onToggle={() => toggleChain(chainSummary.chain)}
          />
        ))}
      </ul>
    </div>
  );
}

interface ChainFilterItemProps {
  chain: string;
  isVisible: boolean;
  onToggle: () => void;
}

function ChainFilterItem({ chain, isVisible, onToggle }: ChainFilterItemProps) {
  return (
    <li>
      <label className="flex items-center gap-2 rounded-md px-3 py-1.5 text-sm text-gray-600 hover:bg-gray-50">
        <input
          type="checkbox"
          checked={isVisible}
          onChange={onToggle}
          className="h-4 w-4 rounded border-gray-300 accent-green-600"
        />
        {chain}
      </label>
    </li>
  );
}
