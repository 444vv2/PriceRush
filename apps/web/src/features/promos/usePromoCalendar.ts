"use client";

import { useEffect, useState } from "react";
import { toIsoDay } from "@/lib/format";
import { getKept, keep } from "@/lib/kept";
import { getPromoCalendar, type PromoDay } from "./api";

const DAY_CHECK_MS = 60_000;
const KEPT_KEY = "promo-calendar";

export function usePromoCalendar() {
  const [calendar, setCalendar] = useState(() => getKept<PromoDay[]>(KEPT_KEY));
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let isMounted = true;
    let loadedDay = "";

    // A tab left open overnight would go on calling yesterday "today".
    const loadOncePerDay = () => {
      const today = toIsoDay(new Date());
      if (today === loadedDay) return;
      getPromoCalendar()
        .then((data) => {
          if (!isMounted) return;
          loadedDay = today;
          setCalendar(data);
          keep(KEPT_KEY, data);
        })
        .catch(() => {
          if (isMounted) setError("Не вдалося завантажити акції. Оновіть сторінку.");
        });
    };

    loadOncePerDay();
    const timer = setInterval(loadOncePerDay, DAY_CHECK_MS);
    return () => {
      isMounted = false;
      clearInterval(timer);
    };
  }, []);

  // A failed reload is repeated in a minute; the board stays meanwhile.
  return { calendar, error: calendar ? null : error };
}
