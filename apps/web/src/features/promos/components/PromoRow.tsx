import Link from "next/link";
import { ProductPhoto } from "@/components/ui/ProductPhoto";
import type { Price } from "@/features/catalog/types";
import { ChainLogo } from "@/features/stores/components/ChainLogo";
import { cn } from "@/lib/cn";
import { discountOf, formatDaysLeft, formatPrice } from "@/lib/format";

interface PromoRowProps {
  entry: Price;
  /** Off on the page of one chain. */
  showChain?: boolean;
  /** Off where the heading of the list already says when the promos end. */
  showTerm?: boolean;
}

/** One line of the board: product, chain, old price, discount, price. */
export function PromoRow({ entry, showChain = true, showTerm = true }: PromoRowProps) {
  const discount = discountOf(entry);

  return (
    <li className="@container border-t border-line">
      <Link
        href={`/products/${entry.product.id}`}
        className={cn(
          "group grid min-h-16 grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-x-3 gap-y-1 py-2 @3xl:gap-x-4",
          showChain
            ? "@3xl:grid-cols-[auto_minmax(0,1fr)_auto_6.5rem_3.5rem_7rem]"
            : "@3xl:grid-cols-[auto_minmax(0,1fr)_6.5rem_3.5rem_7rem]",
        )}
      >
        <ProductPhoto imageUrl={entry.product.imageUrl} size={48} className="row-span-2 self-start @3xl:row-span-1 @3xl:self-center" />
        <span className="col-span-2 underline-offset-4 group-hover:underline @3xl:col-span-1">
          {entry.product.name}
          {showTerm && entry.validUntil && (
            <span className="block text-sm text-muted">{formatDaysLeft(entry.validUntil)}</span>
          )}
        </span>
        {/* One line under the name in a narrow list; in a wide one these are columns of the row. */}
        <span className="flex items-center gap-3 @3xl:contents">
          {showChain && <ChainLogo chain={entry.store.chain} name={entry.store.name} />}
          <span className="hidden text-right text-muted @3xl:block">
            {entry.bulkPrice ? (
              <>
                {formatPrice(entry.price)}
                <span className="block text-sm">за 1 шт</span>
              </>
            ) : (
              entry.oldPrice && <s>{formatPrice(entry.oldPrice)}</s>
            )}
          </span>
          <span className="text-right">{discount !== null && `−${discount}%`}</span>
        </span>
        <span className="text-right font-display text-3xl font-semibold">
          {formatPrice(entry.bulkPrice ?? entry.price)}
          {entry.bulkPrice && (
            <span className="block font-sans text-sm font-normal">від {entry.bulkMinQuantity} шт</span>
          )}
        </span>
      </Link>
    </li>
  );
}
