"use client";

import { useEffect, useState } from "react";
import { getKept, keep } from "@/lib/kept";
import { getStores } from "./api";
import { groupStoresByChain } from "./chains";
import type { ChainSummary } from "./types";

const KEPT_KEY = "store-chains";

interface UseStoreChainsResult {
  chains: ChainSummary[];
  isLoading: boolean;
  error: string | null;
}

export function useStoreChains(): UseStoreChainsResult {
  const [kept] = useState(() => getKept<ChainSummary[]>(KEPT_KEY));
  const [chains, setChains] = useState<ChainSummary[]>(kept ?? []);
  const [isLoading, setIsLoading] = useState(!kept);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let isMounted = true;

    getStores()
      .then((stores) => {
        if (!isMounted) return;
        const loaded = groupStoresByChain(stores);
        setChains(loaded);
        keep(KEPT_KEY, loaded);
      })
      .catch(() => {
        if (isMounted && !kept) setError("Не вдалося завантажити список мереж.");
      })
      .finally(() => {
        if (isMounted) setIsLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, [kept]);

  return { chains, isLoading, error };
}
