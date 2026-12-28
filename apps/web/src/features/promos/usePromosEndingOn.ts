"use client";

import { useEffect, useRef, useState } from "react";
import { getKept, keep } from "@/lib/kept";
import { getPromosEndingOn } from "./api";
import type { Price } from "@/features/catalog/types";

/** Promos of one day, page by page. A new day or store list needs a new `key` on the component. */
export function usePromosEndingOn(date: string, storeIds: string[], pageSize: number) {
  const storeIdsKey = storeIds.join(",");
  const keptKey = `ending|${date}|${storeIdsKey}|${pageSize}`;
  const [kept] = useState(() => getKept<{ items: Price[]; total: number; page: number }>(keptKey));
  const isRestored = useRef(kept !== null);
  const [page, setPage] = useState(kept?.page ?? 1);
  const [items, setItems] = useState<Price[]>(kept?.items ?? []);
  const [total, setTotal] = useState(kept?.total ?? 0);
  const [loadedPage, setLoadedPage] = useState(kept?.page ?? 0);
  const [error, setError] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    // What was only shown again is not kept anew, or old prices would never expire.
    if (loadedPage > 0 && items !== kept?.items) keep(keptKey, { items, total, page: loadedPage });
  }, [kept, keptKey, items, total, loadedPage]);

  useEffect(() => {
    // Back from a product: these pages are here already.
    if (isRestored.current) {
      isRestored.current = false;
      return;
    }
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
