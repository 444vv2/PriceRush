import type { ReactNode } from "react";

export function AuthShell({ children }: { children: ReactNode }) {
  return (
    <div className="grid min-h-screen grid-cols-1 lg:grid-cols-2">
      <div className="hidden bg-panel p-12 lg:flex lg:flex-col lg:justify-between">
        <span className="font-display text-[28px] font-bold">PriceRush</span>
        <div className="max-w-md">
          <p className="font-display text-5xl leading-[1.05] font-bold text-balance">
            Акції супермаркетів Львова на одному табло
          </p>
          <p className="mt-5 text-lg text-muted">
            Видно, де товар дешевший і скільки днів ще діє знижка. Кошик рахуємо
            для кожної мережі, а про потрібну ціну пишемо в Telegram.
          </p>
        </div>
        <span className="text-sm text-muted">© {new Date().getFullYear()} PriceRush</span>
      </div>
      <div className="flex flex-col items-center justify-center gap-10 p-6 sm:p-12">
        <span className="font-display text-[28px] font-bold lg:hidden">PriceRush</span>
        {children}
      </div>
    </div>
  );
}
