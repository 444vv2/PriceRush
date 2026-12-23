"use client";

import { useCallback, useEffect, useState } from "react";
import {
  deletePriceAlert,
  getMyAlerts,
  savePriceAlert,
  type PriceAlert,
} from "./api";

export function useMyAlerts() {
  const [alerts, setAlerts] = useState<PriceAlert[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let isMounted = true;

    getMyAlerts()
      .then((data) => {
        if (isMounted) setAlerts(data);
      })
      .catch(() => {
        if (isMounted) setError("Не вдалося завантажити сповіщення.");
      })
      .finally(() => {
        if (isMounted) setIsLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, []);

  const save = useCallback(
    async (productId: string, targetPrice: string | null) => {
      const saved = await savePriceAlert(productId, targetPrice);
      setAlerts((prev) => [saved, ...prev.filter((a) => a.id !== saved.id)]);
    },
    [],
  );

  const remove = useCallback(async (id: string) => {
    await deletePriceAlert(id);
    setAlerts((prev) => prev.filter((alert) => alert.id !== id));
  }, []);

  return { alerts, isLoading, error, save, remove };
}
