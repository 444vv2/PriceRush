"use client";

import { useEffect, useState } from "react";
import { searchProducts } from "./api";
import type { ProductWithLowestPrice } from "@/features/catalog/types";

const DEBOUNCE_MS = 300;
const MIN_QUERY_LENGTH = 2;

interface UseProductSearchResult {
  results: ProductWithLowestPrice[];
  isLoading: boolean;
}

export function useProductSearch(query: string): UseProductSearchResult {
  const [results, setResults] = useState<ProductWithLowestPrice[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    const trimmedQuery = query.trim();

    if (trimmedQuery.length < MIN_QUERY_LENGTH) {
      setResults([]);
      setIsLoading(false);
      return;
    }

    // A slow answer to an earlier query must not replace the current one.
    let isStale = false;
    setIsLoading(true);
    const timeoutId = setTimeout(() => {
      searchProducts(trimmedQuery)
        .catch(() => [])
        .then((products) => {
          if (isStale) return;
          setResults(products);
          setIsLoading(false);
        });
    }, DEBOUNCE_MS);

    return () => {
      isStale = true;
      clearTimeout(timeoutId);
    };
  }, [query]);

  return { results, isLoading };
}
