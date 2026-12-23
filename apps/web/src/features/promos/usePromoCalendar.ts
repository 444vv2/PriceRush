"use client";

import { useEffect, useState } from "react";
import { getPromoCalendar, type PromoDay } from "./api";

export function usePromoCalendar() {
  const [calendar, setCalendar] = useState<PromoDay[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let isMounted = true;
    getPromoCalendar()
      .then((data) => {
        if (isMounted) setCalendar(data);
      })
      .catch(() => {
        if (isMounted) setError("Не вдалося завантажити акції. Оновіть сторінку.");
      });
    return () => {
      isMounted = false;
    };
  }, []);

  return { calendar, error };
}
