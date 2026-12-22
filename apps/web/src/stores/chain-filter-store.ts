import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";

interface ChainFilterState {
  hiddenChains: string[];
  toggleChain: (chain: string) => void;
  isChainVisible: (chain: string) => boolean;
}

export const useChainFilterStore = create<ChainFilterState>()(
  persist(
    (set, get) => ({
      hiddenChains: [],
      toggleChain: (chain) =>
        set((state) => ({
          hiddenChains: state.hiddenChains.includes(chain)
            ? state.hiddenChains.filter((hidden) => hidden !== chain)
            : [...state.hiddenChains, chain],
        })),
      isChainVisible: (chain) => !get().hiddenChains.includes(chain),
    }),
    {
      name: "pricerush-chain-filter",
      storage: createJSONStorage(() => localStorage),
    },
  ),
);
