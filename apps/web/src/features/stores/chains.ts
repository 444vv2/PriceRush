import type { Store } from "@/features/catalog/types";
import type { ChainSummary } from "./types";

const CHAIN_CONFIG: { name: string; logoUrl: string | null }[] = [
  { name: "AUCHAN", logoUrl: "/logos/auchan.png" },
  { name: "METRO", logoUrl: "/logos/metro.png" },
  { name: "NOVUS", logoUrl: "/logos/novus.png" },
  { name: "SILPO", logoUrl: "/logos/silpo.png" },
  { name: "RUKAVYCHKA", logoUrl: "/logos/rukavychka.png" },
  { name: "BLYZENKO", logoUrl: "/logos/blyzenko.png" },
  { name: "ATB", logoUrl: "/logos/atb.png" },
];

export function groupStoresByChain(stores: Store[]): ChainSummary[] {
  const storesByChain = new Map<string, Store[]>();

  for (const store of stores) {
    const chainStores = storesByChain.get(store.chain) ?? [];
    storesByChain.set(store.chain, [...chainStores, store]);
  }

  const summaries: ChainSummary[] = Array.from(storesByChain.entries()).map(
    ([chain, chainStores]) => ({
      chain,
      representativeStoreId: chainStores[0].id,
      storeCount: chainStores.length,
      logoUrl:
        CHAIN_CONFIG.find((config) => config.name === chain)?.logoUrl ?? null,
    }),
  );

  return summaries.sort((a, b) => sortByDisplayOrder(a.chain, b.chain));
}

export function getChainLogoUrl(chain: string): string | null {
  return CHAIN_CONFIG.find((config) => config.name === chain)?.logoUrl ?? null;
}

function sortByDisplayOrder(chainA: string, chainB: string): number {
  const indexA = CHAIN_CONFIG.findIndex((config) => config.name === chainA);
  const indexB = CHAIN_CONFIG.findIndex((config) => config.name === chainB);

  if (indexA === -1 && indexB === -1) return chainA.localeCompare(chainB);
  if (indexA === -1) return 1;
  if (indexB === -1) return -1;
  return indexA - indexB;
}
