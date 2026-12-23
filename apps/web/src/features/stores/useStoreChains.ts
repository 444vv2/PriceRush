"use client";

import { useEffect, useState } from "react";
import { getStores } from "./api";
import { groupStoresByChain } from "./chains";
import type { ChainSummary } from "./types";

interface UseStoreChainsResult {
  chains: ChainSummary[];
  isLoading: boolean;
  error: string | null;
}

export function useStoreChains(): UseStoreChainsResult {
  const [chains, setChains] = useState<ChainSummary[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let isMounted = true;

    getStores()
      .then((stores) => {
        if (isMounted) setChains(groupStoresByChain(stores));
      })
      .catch(() => {
        if (isMounted) setError("Не вдалося завантажити список мереж.");
      })
      .finally(() => {
        if (isMounted) setIsLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, []);

  return { chains, isLoading, error };
}
