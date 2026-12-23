"use client";

import { useCallback, useEffect, useState } from "react";
import { getMyFavorites, removeFavorite } from "./api";
import type { ProductWithLowestPrice } from "@/features/catalog/types";

interface UseFavoritesResult {
  products: ProductWithLowestPrice[];
  isLoading: boolean;
  error: string | null;
  removeItem: (productId: string) => Promise<void>;
}

export function useFavorites(): UseFavoritesResult {
  const [products, setProducts] = useState<ProductWithLowestPrice[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let isMounted = true;

    getMyFavorites()
      .then((data) => {
        if (isMounted) setProducts(data);
      })
      .catch(() => {
        if (isMounted) setError("Не вдалося завантажити улюблені товари.");
      })
      .finally(() => {
        if (isMounted) setIsLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, []);

  const removeItem = useCallback(async (productId: string) => {
    await removeFavorite(productId);
    setProducts((prev) => prev.filter((product) => product.id !== productId));
  }, []);

  return { products, isLoading, error, removeItem };
}
