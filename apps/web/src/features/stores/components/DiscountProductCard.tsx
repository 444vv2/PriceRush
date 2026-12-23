import Image from "next/image";
import Link from "next/link";
import type { Price } from "@/features/catalog/types";

const ENDING_SOON_DAYS = 3;
const DAY_MS = 24 * 60 * 60 * 1000;

/** "2027-01-05" -> "до 05.01", highlighted when the promo ends within 3 days. */
function PromoEndBadge({ validUntil }: { validUntil: string }) {
  const [year, month, day] = validUntil.split("-").map(Number);
  const end = new Date(year, month - 1, day);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const daysLeft = Math.round((end.getTime() - today.getTime()) / DAY_MS);
  if (daysLeft < 0) return null;

  const soon = daysLeft <= ENDING_SOON_DAYS;
  return (
    <span
      className={
        soon
          ? "inline-block rounded bg-orange-100 px-1.5 py-0.5 text-xs font-medium text-orange-700"
          : "inline-block rounded bg-gray-100 px-1.5 py-0.5 text-xs text-gray-600"
      }
    >
      {daysLeft === 0 ? "останній день" : `до ${String(day).padStart(2, "0")}.${String(month).padStart(2, "0")}`}
    </span>
  );
}

interface DiscountProductCardProps {
  entry: Price;
}

export function DiscountProductCard({ entry }: DiscountProductCardProps) {
  return (
    <Link
      href={`/products/${entry.product.id}`}
      className="flex items-center gap-4 rounded-lg border border-gray-200 p-4 transition hover:border-green-500 hover:shadow-sm"
    >
      {entry.product.imageUrl ? (
        <Image
          src={entry.product.imageUrl}
          alt={entry.product.name}
          width={64}
          height={64}
          className="h-16 w-16 shrink-0 rounded-md object-contain"
        />
      ) : (
        <div className="h-16 w-16 shrink-0 rounded-md bg-gray-100" />
      )}
      <div className="min-w-0 flex-1">
        <p className="text-sm font-medium">{entry.product.name}</p>
        {entry.product.brand && (
          <p className="text-xs text-gray-500">{entry.product.brand}</p>
        )}
        {entry.validUntil && <PromoEndBadge validUntil={entry.validUntil} />}
      </div>
      <div className="shrink-0 text-right">
        <p className="text-base font-semibold text-green-600">
          {entry.price} грн
        </p>
        {entry.oldPrice && (
          <p className="text-xs text-gray-400 line-through">
            {entry.oldPrice} грн
          </p>
        )}
        {entry.discountPercent && (
          <p className="text-xs font-medium text-red-500">
            -{entry.discountPercent}%
          </p>
        )}
      </div>
    </Link>
  );
}
