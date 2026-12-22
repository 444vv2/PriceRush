import Image from "next/image";
import Link from "next/link";
import type { Price } from "@/features/catalog/types";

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
