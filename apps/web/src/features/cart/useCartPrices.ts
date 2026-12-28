"use client";

import { useEffect, useMemo, useState } from "react";
import { getPriceComparisonBatch } from "@/features/products/api";
import { buildStoreSummaries } from "./aggregate";
import type { CartItem } from "./types";
import type { Price } from "@/features/catalog/types";

interface UseCartPricesResult {
  summaries: ReturnType<typeof buildStoreSummaries>;
  /** No prices to show yet. */
  isLoading: boolean;
  /** Not a single price could be loaded. */
  error: string | null;
  /** Why this product has no price: it is loading or failed to. Null when the answer is known. */
  priceNote: (productId: string) => string | null;
}

export function useCartPrices(items: CartItem[]): UseCartPricesResult {
  const [pricesByProduct, setPricesByProduct] = useState<
    Record<string, Price[]>
  >({});
  const [hasFailed, setHasFailed] = useState(false);

  const productIds = useMemo(
    () => items.map((item) => item.productId),
    [items],
  );
  const productIdsKey = productIds.join(",");

  // Only a new product needs a request; the prices of the others are here.
  useEffect(() => {
    setHasFailed(false);
    const missingIds = productIds.filter((id) => !(id in pricesByProduct));
    if (missingIds.length === 0) return;

    let isMounted = true;
    getPriceComparisonBatch(missingIds)
      .then((data) => {
        if (isMounted) setPricesByProduct((prev) => ({ ...prev, ...data }));
      })
      .catch(() => {
        if (isMounted) setHasFailed(true);
      });

    return () => {
      isMounted = false;
    };
  }, [productIdsKey]);

  const summaries = useMemo(
    () => buildStoreSummaries(items, pricesByProduct),
    [items, pricesByProduct],
  );

  // One known price is enough to keep the page: replacing it with a notice
  // would lose the scroll position and close a dialog open in it.
  const hasNothing =
    productIds.length > 0 && productIds.every((id) => !(id in pricesByProduct));

  return {
    summaries,
    isLoading: hasNothing && !hasFailed,
    error: hasNothing && hasFailed ? "Не вдалося завантажити ціни для кошика." : null,
    priceNote: (productId) => {
      if (productId in pricesByProduct) return null;
      return hasFailed
        ? "Не вдалося завантажити ціну. Оновіть сторінку."
        : "Завантажуємо ціну…";
    },
  };
}
