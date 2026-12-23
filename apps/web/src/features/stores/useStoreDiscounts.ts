"use client";

import { useCallback, useEffect, useState } from "react";
import { getStoreDiscounts, type StoreDiscountsFilter } from "./api";
import type { Price } from "@/features/catalog/types";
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

interface UseStoreDiscountsResult {
  items: Price[];
  total: number;
  isLoading: boolean;
  error: string | null;
  hasMore: boolean;
  loadMore: () => void;
}

/** Store promos for the given filter, loaded page by page as the user scrolls. */
export function useStoreDiscounts(
  storeId: string,
  filter: StoreDiscountsFilter = {},
  isFiltered = false,
): UseStoreDiscountsResult {
  const filterKey = JSON.stringify(filter);
  // Pages loaded so far; a new filter starts again from page 1.
  const [pageState, setPageState] = useState({ key: filterKey, page: 1 });
  const page = pageState.key === filterKey ? pageState.page : 1;
  const [items, setItems] = useState<Price[]>([]);
  const [total, setTotal] = useState(0);

  // Loading = the response for the current request has not arrived yet.
  const requestKey = `${storeId}|${filterKey}|${page}`;
  const [loadedKey, setLoadedKey] = useState<string | null>(null);
  const [failedKey, setFailedKey] = useState<string | null>(null);
  const isLoading = loadedKey !== requestKey && failedKey !== requestKey;
  const error =
    failedKey === requestKey ? "Не вдалося завантажити акції цієї мережі." : null;

  useEffect(() => {
    let isMounted = true;

    getStoreDiscounts(storeId, page, PAGE_SIZE, JSON.parse(filterKey))
      .then((discountPage) => {
        if (!isMounted) return;
        setItems((prev) => {
          if (page === 1) return discountPage.items;
          // A live insert may already have brought an item onto the list.
          const seen = new Set(prev.map((item) => item.id));
          return [...prev, ...discountPage.items.filter((item) => !seen.has(item.id))];
        });
        setTotal(discountPage.total);
        setLoadedKey(requestKey);
      })
      .catch(() => {
        if (isMounted) setFailedKey(requestKey);
      });

    return () => {
      isMounted = false;
    };
  }, [storeId, page, filterKey, requestKey]);

  useEffect(() => {
    // A live promo may not match the active filters, so it is not inserted.
    if (isFiltered) return;
    return subscribeGraphQL<{ storeDiscountAdded: Price }>(
      STORE_DISCOUNT_ADDED_SUBSCRIPTION,
      { storeId },
      (data) => {
        const newDiscount = data.storeDiscountAdded;
        if (!newDiscount) return;
        setItems((prev) => {
          const index = prev.findIndex((item) => item.id === newDiscount.id);
          if (index < 0) return [newDiscount, ...prev];
          const next = [...prev];
          next[index] = newDiscount;
          return next;
        });
        setTotal((prev) => prev + 1);
      },
    );
  }, [storeId, isFiltered]);

  const hasMore = items.length < total;
  const loadMore = useCallback(() => {
    if (!isLoading && hasMore) setPageState({ key: filterKey, page: page + 1 });
  }, [isLoading, hasMore, filterKey, page]);

  return { items, total, isLoading, error, hasMore, loadMore };
}
