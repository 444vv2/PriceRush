"use client";

import { useState } from "react";
import { usePriceHistory } from "../usePriceHistory";
import { PriceSparkline } from "./PriceSparkline";
import type { PriceHistoryPeriod } from "../api";

const PERIODS: PriceHistoryPeriod[] = ["WEEK", "MONTH", "YEAR"];

const PERIOD_LABELS: Record<PriceHistoryPeriod, string> = {
  WEEK: "Week",
  MONTH: "Month",
  YEAR: "Year",
};

interface PriceHistoryChartProps {
  productId: string;
}

export function PriceHistoryChart({ productId }: PriceHistoryChartProps) {
  const [period, setPeriod] = useState<PriceHistoryPeriod>("WEEK");
  const { points, isLoading, error } = usePriceHistory(productId, period);

  return (
    <section className="space-y-3">
      <div className="flex items-center justify-between">
        <h2 className="text-base font-medium">Average Price History</h2>
        <PeriodToggle period={period} onChange={setPeriod} />
      </div>

      {isLoading && <p className="text-sm text-gray-500">Loading…</p>}
      {error && <p className="text-sm text-red-600">{error}</p>}

      {!isLoading && !error && points.length < 2 && (
        <p className="text-sm text-gray-500">
          Not enough data to build the chart.
        </p>
      )}

      {!isLoading && !error && points.length >= 2 && (
        <PriceSparkline points={points} />
      )}
    </section>
  );
}

interface PeriodToggleProps {
  period: PriceHistoryPeriod;
  onChange: (period: PriceHistoryPeriod) => void;
}

function PeriodToggle({ period, onChange }: PeriodToggleProps) {
  return (
    <div className="flex gap-1 rounded-md border border-gray-200 p-0.5">
      {PERIODS.map((option) => (
        <button
          key={option}
          type="button"
          onClick={() => onChange(option)}
          className={`rounded px-3 py-1 text-xs font-medium transition ${
            period === option
              ? "bg-green-600 text-white"
              : "text-gray-500 hover:bg-gray-50"
          }`}
        >
          {PERIOD_LABELS[option]}
        </button>
      ))}
    </div>
  );
}
