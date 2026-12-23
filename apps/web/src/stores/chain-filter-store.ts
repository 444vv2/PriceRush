import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";

interface ChainFilterState {
  hiddenChains: string[];
  toggleChain: (chain: string) => void;
}

// Components must select `hiddenChains` itself: selecting a function from the
// store returns the same reference forever, so the component never re-renders.

export const useChainFilterStore = create<ChainFilterState>()(
  persist(
    (set) => ({
      hiddenChains: [],
      toggleChain: (chain) =>
        set((state) => ({
          hiddenChains: state.hiddenChains.includes(chain)
            ? state.hiddenChains.filter((hidden) => hidden !== chain)
            : [...state.hiddenChains, chain],
        })),
    }),
    {
      name: "pricerush-chain-filter",
      storage: createJSONStorage(() => localStorage),
    },
  ),
);
