import type { Metadata } from "next";
import { JetBrains_Mono, Rubik } from "next/font/google";
import Link from "next/link";

const rubik = Rubik({ subsets: ["latin", "cyrillic"] });
const mono = JetBrains_Mono({ subsets: ["latin", "cyrillic"] });

export const metadata: Metadata = {
  title: "Сторінку не знайдено | PriceRush",
};

const RECEIPT_ROWS = [
  ["Сторінка, 1 шт", "не знайдено"],
  ["Посилання", "застаріле"],
  ["Знижка", "0%"],
];

// Decorative only: the bars do not encode a real barcode.
const BAR_WIDTHS = [..."3124113214211312413122141321124131213"].map(Number);

const LINK_CLASS =
  "inline-flex min-h-12 items-center justify-center rounded-lg border-2 px-6 font-semibold focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white";

export default function NotFound() {
  return (
    <main
      lang="uk"
      className={`${rubik.className} flex min-h-screen items-center justify-center overflow-x-hidden bg-green-900 px-6 py-12 text-white`}
    >
      <div className="flex w-full max-w-[1080px] flex-wrap items-center justify-center gap-x-24 gap-y-14">
        <div className="flex max-w-[520px] flex-[1_1_320px] flex-col gap-6">
          <h1 className="text-[clamp(38px,5vw,60px)] leading-[1.05] font-bold text-balance">
            Цю сторінку не пробили на касі
          </h1>
          <p className="max-w-[42ch] text-lg text-green-100">
            Посилання застаріло або в адресі помилка. Знижки й ваш кошик на
            місці.
          </p>
          <div className="flex flex-wrap gap-3">
            <Link
              href="/dashboard"
              className={`${LINK_CLASS} border-white bg-white text-green-900 hover:border-green-100 hover:bg-green-100`}
            >
              Перейти до знижок
            </Link>
            <Link
              href="/cart"
              className={`${LINK_CLASS} border-green-300 hover:bg-green-800`}
            >
              Відкрити кошик
            </Link>
          </div>
        </div>

        <Receipt />
      </div>
    </main>
  );
}

function Receipt() {
  return (
    <div className="min-w-[280px] flex-[0_1_380px] rotate-2">
      <div
        className={`${mono.className} space-y-4 bg-white px-7 pt-8 pb-6 text-[15px] text-neutral-900`}
      >
        <div className="text-center">
          <p className="text-[22px] font-extrabold">PriceRush</p>
          <p>Львів</p>
        </div>
        <div className="space-y-4 border-y-2 border-dashed border-neutral-400 py-4">
          {RECEIPT_ROWS.map(([label, value]) => (
            <p key={label} className="flex justify-between gap-4">
              <span>{label}</span>
              <span className="text-right">{value}</span>
            </p>
          ))}
        </div>
        <p className="flex items-baseline justify-between border-b-2 border-dashed border-neutral-400 pb-4 font-extrabold">
          <span className="text-xl">Разом</span>
          <span className="text-[64px] leading-none">404</span>
        </p>
        <div aria-hidden="true" className="flex h-12 justify-between">
          {BAR_WIDTHS.map((width, index) => (
            <span
              key={index}
              className="bg-neutral-900"
              style={{ width: `${width * 0.65}%` }}
            />
          ))}
        </div>
        <p className="text-center">Чек не підлягає оплаті</p>
      </div>
      <TornEdge />
    </div>
  );
}

function TornEdge() {
  const teeth = Array.from(
    { length: 16 },
    (_, i) => `L${i * 20 + 10} 10L${i * 20 + 20} 0`,
  ).join("");

  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 320 10"
      preserveAspectRatio="none"
      className="-mt-px block h-3 w-full fill-white"
    >
      <path d={`M0 0${teeth}Z`} />
    </svg>
  );
}
