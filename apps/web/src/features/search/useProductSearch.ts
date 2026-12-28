"use client";

import { useEffect, useState } from "react";
import { searchProducts } from "./api";
import type { ProductWithLowestPrice } from "@/features/catalog/types";

const DEBOUNCE_MS = 300;
const MIN_QUERY_LENGTH = 2;

export const SEARCH_FAILED = "Пошук зараз не працює. Спробуйте ще раз трохи згодом.";

interface UseProductSearchResult {
  results: ProductWithLowestPrice[];
  isLoading: boolean;
  hasFailed: boolean;
}

export function useProductSearch(query: string): UseProductSearchResult {
  const [results, setResults] = useState<ProductWithLowestPrice[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [hasFailed, setHasFailed] = useState(false);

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
        .then((products) => ({ products, hasFailed: false }))
        .catch(() => ({ products: [], hasFailed: true }))
        .then((answer) => {
          if (isStale) return;
          setResults(answer.products);
          setHasFailed(answer.hasFailed);
          setIsLoading(false);
        });
    }, DEBOUNCE_MS);

    return () => {
      isStale = true;
      clearTimeout(timeoutId);
    };
  }, [query]);

  return { results, isLoading, hasFailed };
}
