"use client";

import { useEffect, useState } from "react";
import { getStoreDiscounts } from "./api";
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

export function useStoreDiscounts(storeId: string): UseStoreDiscountsResult {
  const [page, setPage] = useState(1);
  const [items, setItems] = useState<Price[]>([]);
  const [total, setTotal] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let isMounted = true;
    setIsLoading(true);

    getStoreDiscounts(storeId, page, PAGE_SIZE)
      .then((discountPage) => {
        if (!isMounted) return;
        setItems(discountPage.items);
        setTotal(discountPage.total);
      })
      .catch(() => {
        if (isMounted) {
          setError("Cannot load discounts for this store.");
        }
      })
      .finally(() => {
        if (isMounted) setIsLoading(false);
      });

    const unsubscribe = subscribeGraphQL<{ storeDiscountAdded: Price }>(
      STORE_DISCOUNT_ADDED_SUBSCRIPTION,
      { storeId },
      (data) => {
        if (!isMounted || !data.storeDiscountAdded) return;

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
  }, [storeId, page]);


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
