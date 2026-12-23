import Link from "next/link";
import { ProductPhoto } from "@/components/ui/ProductPhoto";
import type { Price } from "@/features/catalog/types";
import { ChainLogo } from "@/features/stores/components/ChainLogo";
import { cn } from "@/lib/cn";
import { daysUntil, discountOf, formatDaysLeft, formatPrice } from "@/lib/format";

interface PromoRowProps {
  entry: Price;
  /** Off on the page of one chain. */
  showChain?: boolean;
}

/** One line of the board: product, chain, price, discount, days left. */
export function PromoRow({ entry, showChain = true }: PromoRowProps) {
  const discount = discountOf(entry);
  const isLastDay = Boolean(entry.validUntil) && daysUntil(entry.validUntil!) <= 0;

  return (
    <li className="@container border-t border-line">
      <Link
        href={`/products/${entry.product.id}`}
        className={cn(
          "grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-x-3 gap-y-1 px-4 py-2.5 hover:bg-line/40 @4xl:gap-x-4 @4xl:px-5",
          showChain
            ? "@4xl:grid-cols-[auto_minmax(0,1fr)_6rem_8.5rem_7rem_4rem_8.5rem]"
            : "@4xl:grid-cols-[auto_minmax(0,1fr)_8.5rem_6rem_4rem_7.5rem]",
        )}
      >
        <ProductPhoto imageUrl={entry.product.imageUrl} size={56} className="row-span-2 @4xl:row-span-1" />
        <span className="col-span-2 leading-snug @4xl:col-span-1 @4xl:text-lg">{entry.product.name}</span>
        {/* One line under the name in a narrow list; in a wide one these are columns of the row. */}
        <span className="flex items-center gap-2 @4xl:contents">
          {showChain && (
            <ChainLogo
              chain={entry.store.chain}
              name={entry.store.name}
              className="h-7 w-12 @4xl:h-10 @4xl:w-24"
            />
          )}
          <span className="hidden text-right text-[17px] leading-tight text-muted @4xl:order-2 @4xl:block">
            {entry.bulkPrice ? (
              <>
                {formatPrice(entry.price)}
                <span className="block text-sm">за 1 шт</span>
              </>
            ) : (
              entry.oldPrice && <s>{formatPrice(entry.oldPrice)}</s>
            )}
          </span>
          <span className="text-sm font-semibold @4xl:order-3 @4xl:text-right @4xl:font-display @4xl:text-[22px]">
            {discount !== null && `−${discount}%`}
          </span>
          <span
            className={cn(
              "text-sm @4xl:order-4 @4xl:text-right @4xl:text-base",
              isLastDay ? "font-semibold text-accent" : "text-muted",
            )}
          >
            {entry.validUntil ? formatDaysLeft(entry.validUntil) : "без дати"}
          </span>
        </span>
        <span className="text-right font-display text-[26px] leading-none font-bold text-accent @4xl:order-1 @4xl:text-[34px]">
          {formatPrice(entry.bulkPrice ?? entry.price)}
          {entry.bulkPrice && (
            <span className="mt-1 block font-sans text-sm font-semibold">від {entry.bulkMinQuantity} шт</span>
          )}
        </span>
      </Link>
    </li>
  );
}
