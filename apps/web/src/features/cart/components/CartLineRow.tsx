"use client";

import { useState } from "react";
import Link from "next/link";
import { ProductPhoto } from "@/components/ui/ProductPhoto";
import { cn } from "@/lib/cn";
import { formatDay, formatPrice, unitPrice } from "@/lib/format";
import type { StoreCartLine } from "../aggregate";
import { QuantityStepper } from "./QuantityStepper";
import { ReplaceProductModal } from "./ReplaceProductModal";

interface CartLineRowProps {
  line: StoreCartLine;
  /** Shown when the chain does not sell the product: "Немає в Сільпо". */
  storeName: string | null;
  /** Shown instead while it is not known whether any chain sells it. */
  priceNote: string | null;
  onChangeQuantity: (cartItemId: string, quantity: number) => void;
  onReplace: (cartItemId: string, productId: string) => void;
  onRemove: (cartItemId: string) => void;
}

const ACTION_CLASS =
  "min-h-10 text-sm underline-offset-4 hover:underline";

export function CartLineRow({
  line,
  storeName,
  priceNote,
  onChangeQuantity,
  onReplace,
  onRemove,
}: CartLineRowProps) {
  const [isReplacing, setIsReplacing] = useState(false);
  const { price, product, quantity } = line;

  const handleReplace = (productId: string) => {
    onReplace(line.cartItemId, productId);
    setIsReplacing(false);
  };

  return (
    <li className="flex items-start gap-4 border-t border-line py-3">
      <ProductPhoto imageUrl={product.imageUrl} size={48} />

      <div className="min-w-0 flex-1">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <Link href={`/products/${product.id}`} className="underline-offset-4 hover:underline">
              {product.name}
            </Link>
            {price ? (
              <p className="text-sm text-muted">
                {price.validUntil ? `до ${formatDay(price.validUntil)}` : "без дати завершення"}
                {quantity > 1 && `, ${formatPrice(unitPrice(price, quantity))} за одиницю`}
                {price.bulkPrice &&
                  quantity < price.bulkMinQuantity! &&
                  `, від ${price.bulkMinQuantity} шт по ${formatPrice(price.bulkPrice)}`}
              </p>
            ) : priceNote ? (
              <p role="status" className="text-sm text-muted">{priceNote}</p>
            ) : (
              <p className="text-sm text-danger">
                {storeName ? `Немає в мережі ${storeName}` : "Зараз немає в жодній мережі"}
              </p>
            )}
          </div>
          {price && (
            <span className="font-display text-3xl font-semibold">
              {formatPrice(unitPrice(price, quantity) * quantity)}
            </span>
          )}
        </div>
        <div className="mt-2 flex flex-wrap items-center gap-x-4">
          {price && (
            <QuantityStepper
              quantity={quantity}
              onChange={(next) => onChangeQuantity(line.cartItemId, next)}
            />
          )}
          <button type="button" onClick={() => setIsReplacing(true)} className={cn(ACTION_CLASS, price ? "text-muted" : "underline")}>
            Замінити
          </button>
          <button type="button" onClick={() => onRemove(line.cartItemId)} className={cn(ACTION_CLASS, "text-muted")}>
            Видалити
          </button>
        </div>
      </div>

      {isReplacing && (
        <ReplaceProductModal onSelect={handleReplace} onClose={() => setIsReplacing(false)} />
      )}
    </li>
  );
}
