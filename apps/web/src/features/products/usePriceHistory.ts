"use client";

import { useEffect, useState } from "react";
import { getPriceHistory } from "./api";
import type { PriceHistoryPeriod, PricePoint } from "./api";

interface UsePriceHistoryResult {
  points: PricePoint[];
  isLoading: boolean;
  error: string | null;
}

export function usePriceHistory(
  productId: string,
  period: PriceHistoryPeriod,
): UsePriceHistoryResult {
  const [points, setPoints] = useState<PricePoint[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let isMounted = true;
    setIsLoading(true);
    setError(null);

    getPriceHistory(productId, period)
      .then((data) => {
        if (isMounted) setPoints(data);
      })
      .catch(() => {
        if (isMounted) setError("Не вдалося завантажити історію ціни.");
      })
      .finally(() => {
        if (isMounted) setIsLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, [productId, period]);

  return { points, isLoading, error };
}
