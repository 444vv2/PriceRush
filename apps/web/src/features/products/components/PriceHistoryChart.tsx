"use client";

import { useState } from "react";
import { Notice } from "@/components/ui/Notice";
import { usePriceHistory } from "../usePriceHistory";
import type { PriceHistoryPeriod } from "../api";
import { PriceStepChart } from "./PriceStepChart";

const PERIODS: { value: PriceHistoryPeriod; label: string }[] = [
  { value: "WEEK", label: "Тиждень" },
  { value: "MONTH", label: "Місяць" },
  { value: "YEAR", label: "Рік" },
];

export function PriceHistoryChart({ productId }: { productId: string }) {
  const [period, setPeriod] = useState<PriceHistoryPeriod>("MONTH");
  const { points, isLoading, error } = usePriceHistory(productId, period);

  return (
    <section className="min-w-0 rounded-[14px] bg-panel p-4 sm:p-6">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-2.5">
        <h2 className="font-display text-[26px] font-semibold">Середня ціна, грн</h2>
        <div role="group" aria-label="Період" className="flex gap-1">
          {PERIODS.map(({ value, label }) => (
            <button
              key={value}
              type="button"
              aria-pressed={period === value}
              onClick={() => setPeriod(value)}
              className="min-h-11 rounded-full px-4 hover:bg-line aria-pressed:bg-ink aria-pressed:text-board"
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {error ? (
        <Notice isError>{error}</Notice>
      ) : isLoading ? (
        <Notice>Завантаження…</Notice>
      ) : points.length < 2 ? (
        <Notice>Для графіка поки замало даних: потрібні ціни хоча б за два дні.</Notice>
      ) : (
        <PriceStepChart points={points} />
      )}
    </section>
  );
}
