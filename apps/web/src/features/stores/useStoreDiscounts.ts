"use client";

import { useEffect, useState } from "react";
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
      isPromo
      cardRestricted
      collectedAt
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
  page: number;
  pageSize: number;
  isLoading: boolean;
  error: string | null;
  goToNextPage: () => void;
  goToPreviousPage: () => void;
}

export function useStoreDiscounts(
  storeId: string,
  filter: StoreDiscountsFilter = {},
  isFiltered = false,
): UseStoreDiscountsResult {
  const filterKey = JSON.stringify(filter);
  // A new filter starts again from page 1 without an extra render-and-fetch.
  const [pageState, setPageState] = useState({ key: filterKey, page: 1 });
  const page = pageState.key === filterKey ? pageState.page : 1;
  const setPage = (update: (prev: number) => number) =>
    setPageState({ key: filterKey, page: update(page) });
  const [items, setItems] = useState<Price[]>([]);
  const [total, setTotal] = useState(0);
  // Loading = the response for the current request has not arrived yet.
  const requestKey = `${storeId}|${filterKey}|${page}`;
  const [loadedKey, setLoadedKey] = useState<string | null>(null);
  const [failedKey, setFailedKey] = useState<string | null>(null);
  const isLoading = loadedKey !== requestKey && failedKey !== requestKey;
  const error =
    failedKey === requestKey ? "Cannot load discounts for this store." : null;

  useEffect(() => {
    let isMounted = true;

    getStoreDiscounts(storeId, page, PAGE_SIZE, JSON.parse(filterKey))
      .then((discountPage) => {
        if (!isMounted) return;
        setItems(discountPage.items);
        setTotal(discountPage.total);
        setLoadedKey(requestKey);
      })
      .catch(() => {
        if (isMounted) setFailedKey(requestKey);
      });

    const unsubscribe = subscribeGraphQL<{ storeDiscountAdded: Price }>(
      STORE_DISCOUNT_ADDED_SUBSCRIPTION,
      { storeId },
      (data) => {
        // A live promo may not match the active filters, so it is not inserted.
        if (!isMounted || !data.storeDiscountAdded || isFiltered) return;

        const newDiscount = data.storeDiscountAdded;
        setItems((prev) => {
          const index = prev.findIndex((item) => item.id === newDiscount.id);
          if (index >= 0) {
            const next = [...prev];
            next[index] = newDiscount;
            return next;
          }
          if (page === 1) {
            return [newDiscount, ...prev.slice(0, PAGE_SIZE - 1)];
          }
          return prev;
        });

        setTotal((prev) => prev + 1);
      },
    );

    return () => {
      isMounted = false;
      unsubscribe();
    };
  }, [storeId, page, filterKey, isFiltered, requestKey]);


  const goToNextPage = () => {
    if (page * PAGE_SIZE < total) setPage((prev) => prev + 1);
  };

  const goToPreviousPage = () => {
    setPage((prev) => Math.max(1, prev - 1));
  };

  return {
    items,
    total,
    page,
    pageSize: PAGE_SIZE,
    isLoading,
    error,
    goToNextPage,
    goToPreviousPage,
  };
}
