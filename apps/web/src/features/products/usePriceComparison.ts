"use client";

import { useEffect, useState } from "react";
import { getPriceComparison } from "./api";
import type { Price, Product } from "@/features/catalog/types";
import { subscribeGraphQL } from "@/lib/subscription-client";

const PRICE_UPDATED_SUBSCRIPTION = `
  subscription PriceUpdated($productId: ID!) {
    priceUpdated(productId: $productId) {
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
        imageUrl
        barcode
      }
    }
  }
`;

interface UsePriceComparisonResult {
  product: Product | null;
  prices: Price[];
  isLoading: boolean;
  error: string | null;
  lastUpdatedStoreId: string | null;
}

export function usePriceComparison(
  productId: string,
): UsePriceComparisonResult {
  const [product, setProduct] = useState<Product | null>(null);
  const [prices, setPrices] = useState<Price[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [lastUpdatedStoreId, setLastUpdatedStoreId] = useState<string | null>(
    null,
  );

  useEffect(() => {
    let isMounted = true;
    setIsLoading(true);

    const load = () =>
      getPriceComparison(productId).then((data) => {
        if (!isMounted) return;
        setProduct(data.product);
        setPrices(data.priceComparison);
      });

    load()
      .catch(() => {
        if (isMounted) {
          setError("Не вдалося завантажити ціни на цей товар.");
        }
      })
      .finally(() => {
        if (isMounted) setIsLoading(false);
      });

    const unsubscribe = subscribeGraphQL<{ priceUpdated: Price }>(
      PRICE_UPDATED_SUBSCRIPTION,
      { productId },
      (data) => {
        if (!isMounted || !data.priceUpdated) return;

        const updatedPrice = data.priceUpdated;
        setLastUpdatedStoreId(updatedPrice.store.id);

        setPrices((prev) => {
          const index = prev.findIndex(
            (p) => p.store.id === updatedPrice.store.id,
          );
          if (index >= 0) {
            const next = [...prev];
            next[index] = {
              ...next[index],
              ...updatedPrice,
              product: next[index].product || updatedPrice.product,
            };
            return next.sort((a, b) => Number(a.price) - Number(b.price));
          } else {
            return [...prev, updatedPrice].sort(
              (a, b) => Number(a.price) - Number(b.price),
            );
          }
        });

        setTimeout(() => {
          if (isMounted) {
            setLastUpdatedStoreId(null);
          }
        }, 3000);
      },
      // The prices on screen are still the best known ones if this fails.
      () => void load().catch(() => undefined),
    );

    return () => {
      isMounted = false;
      unsubscribe();
    };
  }, [productId]);

  return { product, prices, isLoading, error, lastUpdatedStoreId };
}
