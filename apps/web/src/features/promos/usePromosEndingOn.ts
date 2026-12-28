"use client";

import { useEffect, useState } from "react";
import { getPromosEndingOn } from "./api";
import type { Price } from "@/features/catalog/types";

/** Promos of one day, page by page. A new day or store list needs a new `key` on the component. */
export function usePromosEndingOn(date: string, storeIds: string[], pageSize: number) {
  const [page, setPage] = useState(1);
  const [items, setItems] = useState<Price[]>([]);
  const [total, setTotal] = useState(0);
  const [loadedPage, setLoadedPage] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);
  const storeIdsKey = storeIds.join(",");

  useEffect(() => {
    let isMounted = true;
    getPromosEndingOn(date, storeIdsKey.split(","), page, pageSize)
      .then((data) => {
        if (!isMounted) return;
        setItems((prev) => {
          // Prices change while the list is open, so a row can move to the next page.
          const seen = new Set(prev.map((item) => item.id));
          return [...prev, ...data.items.filter((item) => !seen.has(item.id))];
        });
        setTotal(data.total);
        setLoadedPage(page);
      })
      .catch(() => {
        if (isMounted) setError("Не вдалося завантажити товари.");
      });
    return () => {
      isMounted = false;
    };
  }, [date, storeIdsKey, page, pageSize, attempt]);

  return {
    items,
    error,
    isLoading: loadedPage < page && !error,
    hasMore: loadedPage * pageSize < total,
    /** The next page, or the failed one again: then only `attempt` changes. */
    loadMore: () => {
      setError(null);
      setPage(loadedPage + 1);
      setAttempt((n) => n + 1);
    },
  };
}
