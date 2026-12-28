"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { getStoreDiscounts, type StoreDiscountsFilter } from "./api";
import type { Price } from "@/features/catalog/types";
import { getKept, keep } from "@/lib/kept";
import { subscribeGraphQL } from "@/lib/subscription-client";

const STORE_DISCOUNT_ADDED_SUBSCRIPTION = `
  subscription StoreDiscountAdded($storeId: ID!) {
    storeDiscountAdded(storeId: $storeId) {
      id
      price
      oldPrice
      discountPercent
      bulkPrice
      bulkMinQuantity
      isPromo
      cardRestricted
      collectedAt
      validUntil
      store {
        id
        name
        chain
        city
        address
      }
      product {
        id
        name
        brand
        category
        barcode
        imageUrl
      }
    }
  }
`;

const PAGE_SIZE = 20;

interface DiscountList {
  items: Price[];
  total: number;
}

interface UseStoreDiscountsResult {
  items: Price[];
  total: number;
  isLoading: boolean;
  error: string | null;
  hasMore: boolean;
  loadMore: () => void;
  /** Asks again for the page that failed. */
  retry: () => void;
}

/** Store promos for the given filter, loaded page by page as the user scrolls. */
export function useStoreDiscounts(
  storeId: string,
  filter: StoreDiscountsFilter = {},
  isFiltered = false,
): UseStoreDiscountsResult {
  const filterKey = JSON.stringify(filter);
  const keptKey = `store|${storeId}|${filterKey}`;
  const [kept] = useState(() => getKept<DiscountList & { page: number }>(keptKey));
  const isRestored = useRef(kept !== null);
  // Pages loaded so far; a new filter starts again from page 1.
  const [pageState, setPageState] = useState({ key: filterKey, page: kept?.page ?? 1 });
  if (pageState.key !== filterKey) setPageState({ key: filterKey, page: 1 });
  const page = pageState.key === filterKey ? pageState.page : 1;
  const [{ items, total }, setList] = useState<DiscountList>({
    items: kept?.items ?? [],
    total: kept?.total ?? 0,
  });

  // Loading = the response for the current request has not arrived yet.
  const requestKey = `${storeId}|${filterKey}|${page}`;
  const [loadedKey, setLoadedKey] = useState(kept ? requestKey : null);
  const [failedKey, setFailedKey] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);
  const isLoading = loadedKey !== requestKey && failedKey !== requestKey;
  const error = failedKey === requestKey ? "Не вдалося завантажити акції цієї мережі." : null;

  useEffect(() => {
    // What was only shown again is not kept anew, or old prices would never expire.
    if (loadedKey === requestKey && items !== kept?.items) keep(keptKey, { items, total, page });
  }, [kept, loadedKey, requestKey, keptKey, items, total, page]);

  useEffect(() => {
    // Back from a product: these pages are here already.
    if (isRestored.current) {
      isRestored.current = false;
      return;
    }
    let isMounted = true;

    getStoreDiscounts(storeId, page, PAGE_SIZE, JSON.parse(filterKey))
      .then((discountPage) => {
        if (!isMounted) return;
        setList((prev) => {
          if (page === 1) return discountPage;
          // A live insert may already have brought a product onto the list.
          const seen = new Set(prev.items.map((item) => item.product.id));
          return {
            items: [
              ...prev.items,
              ...discountPage.items.filter((item) => !seen.has(item.product.id)),
            ],
            total: discountPage.total,
          };
        });
        setLoadedKey(requestKey);
        setFailedKey(null);
      })
      .catch(() => {
        if (!isMounted) return;
        // The rows on screen belong to the previous filter.
        if (page === 1) {
          setList({ items: [], total: 0 });
          // Or going back to that filter would look loaded and empty.
          setLoadedKey(null);
        }
        setFailedKey(requestKey);
      });

    return () => {
      isMounted = false;
    };
  }, [storeId, page, filterKey, requestKey, attempt]);

  useEffect(() => {
    // A live promo may not match the active filters, so it is not inserted.
    if (isFiltered) return;
    return subscribeGraphQL<{ storeDiscountAdded: Price }>(
      STORE_DISCOUNT_ADDED_SUBSCRIPTION,
      { storeId },
      (data) => {
        const newDiscount = data.storeDiscountAdded;
        if (!newDiscount) return;
        setList((prev) => {
          // By product: every price change is a new row with its own id.
          const index = prev.items.findIndex((item) => item.product.id === newDiscount.product.id);
          if (index < 0) {
            const items = [newDiscount, ...prev.items];
            // It may be a promo from a page not loaded yet, already counted in the total.
            return { items, total: Math.max(prev.total, items.length) };
          }
          return { ...prev, items: prev.items.map((item, i) => (i === index ? newDiscount : item)) };
        });
      },
    );
  }, [storeId, isFiltered]);

  // By pages, not items: a row that moved between pages would never be counted.
  // After an error the list waits for retry(), or it would ask again and again.
  const hasMore = !error && page * PAGE_SIZE < total;
  const loadMore = useCallback(() => {
    if (!isLoading && hasMore) setPageState({ key: filterKey, page: page + 1 });
  }, [isLoading, hasMore, filterKey, page]);

  const retry = useCallback(() => {
    setFailedKey(null);
    setAttempt((n) => n + 1);
  }, []);

  return { items, total, isLoading, error, hasMore, loadMore, retry };
}
