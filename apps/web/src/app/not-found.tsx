import type { Metadata } from "next";
import Link from "next/link";
import { buttonClasses } from "@/components/ui/Button";
import { PageTitle } from "@/components/ui/PageTitle";

export const metadata: Metadata = {
  title: "Сторінку не знайдено | PriceRush",
};

export default function NotFound() {
  return (
    <main className="flex min-h-screen flex-wrap content-center items-center justify-center gap-x-24 gap-y-14 px-6 py-12">
      <div className="w-full max-w-[440px]">
        <PageTitle>Такої сторінки немає</PageTitle>
        <p className="mt-3 text-muted">Посилання застаріло або в адресі помилка</p>
        <div className="mt-6 flex flex-wrap gap-2">
          <Link href="/dashboard" className={buttonClasses()}>
            До табло
          </Link>
          <Link href="/cart" className={buttonClasses("outline")}>
            Відкрити кошик
          </Link>
        </div>
      </div>

      <Receipt />
    </main>
  );
}

function Receipt() {
  return (
    <div className="w-full max-w-[360px] text-board">
      <div className="space-y-5 bg-ink px-7 pt-8 pb-6">
        <div className="text-center">
          <p className="font-display text-3xl font-semibold">PriceRush</p>
          <p>Львів</p>
        </div>
        <p className="flex justify-between gap-4 border-y border-dashed border-bar py-5">
          <span>Сторінка, 1 шт</span>
          <span>не знайдено</span>
        </p>
        <p className="flex items-baseline justify-between font-display font-semibold">
          <span className="text-xl">Разом</span>
          <span className="text-4xl">404</span>
        </p>
      </div>
      <TornEdge />
    </div>
  );
}

function TornEdge() {
  const teeth = Array.from(
    { length: 18 },
    (_, i) => `L${i * 20 + 10} 10L${i * 20 + 20} 0`,
  ).join("");

  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 360 10"
      preserveAspectRatio="none"
      className="-mt-px block h-2.5 w-full fill-ink"
    >
      <path d={`M0 0${teeth}Z`} />
    </svg>
  );
}
