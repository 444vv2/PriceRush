"use client";

import { useEffect, useMemo, useState } from "react";
import { getPriceComparisonBatch } from "@/features/products/api";
import { buildStoreSummaries } from "./aggregate";
import type { CartItem } from "./types";
import type { Price } from "@/features/catalog/types";

interface UseCartPricesResult {
  summaries: ReturnType<typeof buildStoreSummaries>;
  isLoading: boolean;
  error: string | null;
}

export function useCartPrices(items: CartItem[]): UseCartPricesResult {
  const [pricesByProduct, setPricesByProduct] = useState<
    Record<string, Price[]>
  >({});
  const [error, setError] = useState<string | null>(null);

  const productIds = useMemo(
    () => items.map((item) => item.productId),
    [items],
  );
  const productIdsKey = productIds.join(",");

  useEffect(() => {
    if (productIds.length === 0) {
      setPricesByProduct({});
      setError(null);
      return;
    }

    let isMounted = true;
    setError(null);

    getPriceComparisonBatch(productIds)
      .then((data: Record<string, Price[]>) => {
        if (isMounted) setPricesByProduct(data);
      })
      .catch(() => {
        if (isMounted) setError("Не вдалося завантажити ціни для кошика.");
      });

    return () => {
      isMounted = false;
    };
  }, [productIdsKey]);

  const summaries = useMemo(
    () => buildStoreSummaries(items, pricesByProduct),
    [items, pricesByProduct],
  );

  // Not after a removal: the page would close a dialog open in it.
  const isLoading = !error && productIds.some((id) => !(id in pricesByProduct));

  return { summaries, isLoading, error };
}
