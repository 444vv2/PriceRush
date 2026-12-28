"use client";

import { useEffect, useState } from "react";
import { getIsFavorited, addFavorite, removeFavorite } from "./api";

interface UseFavoriteResult {
  isFavorited: boolean;
  isLoading: boolean;
  toggle: () => Promise<void>;
}

export function useFavorite(productId: string): UseFavoriteResult {
  const [isFavorited, setIsFavorited] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;

    getIsFavorited(productId)
      .then((value) => {
        if (isMounted) setIsFavorited(value);
      })
      .catch(() => {})
      .finally(() => {
        if (isMounted) setIsLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, [productId]);

  const toggle = async () => {
    const nextValue = !isFavorited;
    setIsFavorited(nextValue);
    // The button waits: two requests at once could be saved in the wrong order.
    setIsLoading(true);

    try {
      if (nextValue) {
        await addFavorite(productId);
      } else {
        await removeFavorite(productId);
      }
    } catch {
      setIsFavorited(!nextValue);
    } finally {
      setIsLoading(false);
    }
  };

  return { isFavorited, isLoading, toggle };
}
