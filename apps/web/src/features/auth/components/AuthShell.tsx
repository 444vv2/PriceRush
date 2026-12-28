import type { ReactNode } from "react";
import { CalendarPreview } from "@/features/promos/components/CalendarPreview";

export function AuthShell({ children }: { children: ReactNode }) {
  return (
    <div className="grid min-h-screen grid-cols-1 lg:grid-cols-2">
      <div className="hidden bg-panel p-12 pt-10 lg:flex lg:flex-col lg:justify-between lg:gap-12">
        <span className="font-display text-3xl font-semibold">PriceRush</span>
        <div className="space-y-12">
          <div>
            <p className="font-display text-4xl font-semibold text-balance">
              Акції супермаркетів Львова на одному табло
            </p>
            <p className="mt-3 text-muted">Видно, де товар дешевший і скільки днів ще діє знижка</p>
          </div>
          <CalendarPreview />
        </div>
      </div>
      <div className="flex flex-col items-center justify-center gap-10 p-6 sm:p-12">
        <span className="w-full max-w-sm font-display text-3xl font-semibold lg:hidden">PriceRush</span>
        {children}
      </div>
    </div>
  );
}
