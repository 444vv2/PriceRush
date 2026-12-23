"use client";

import { useState } from "react";
import Link from "next/link";
import { ProductPhoto } from "@/components/ui/ProductPhoto";
import { formatDay, formatPrice, unitPrice } from "@/lib/format";
import type { StoreCartLine } from "../aggregate";
import { QuantityStepper } from "./QuantityStepper";
import { ReplaceProductModal } from "./ReplaceProductModal";

interface CartLineRowProps {
  line: StoreCartLine;
  /** Shown when the chain does not sell the product: "Немає в Сільпо". */
  storeName: string | null;
  onChangeQuantity: (cartItemId: string, quantity: number) => void;
  onReplace: (cartItemId: string, productId: string) => void;
  onRemove: (cartItemId: string) => void;
}

const ACTION_CLASS =
  "min-h-10 text-[15px] text-muted underline underline-offset-4 hover:text-accent";

export function CartLineRow({
  line,
  storeName,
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
    <li className="flex items-start gap-3 border-t border-line px-4 py-3 sm:gap-4 sm:px-5">
      <ProductPhoto imageUrl={product.imageUrl} size={56} />

      <div className="min-w-0 flex-1">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <Link href={`/products/${product.id}`} className="leading-snug hover:text-accent sm:text-lg">
              {product.name}
            </Link>
            {price ? (
              <p className="text-[15px] text-muted">
                {price.validUntil ? `до ${formatDay(price.validUntil)}` : "без дати завершення"}
                {quantity > 1 && `, ${formatPrice(unitPrice(price, quantity))} за одиницю`}
                {price.bulkPrice &&
                  quantity < price.bulkMinQuantity! &&
                  `, від ${price.bulkMinQuantity} шт по ${formatPrice(price.bulkPrice)}`}
              </p>
            ) : (
              <p className="text-[15px] font-medium text-accent">
                {storeName ? `Немає в мережі ${storeName}` : "Зараз немає в жодній мережі"}
              </p>
            )}
          </div>
          {price && (
            <span className="font-display text-[26px] leading-none font-bold text-accent sm:text-[32px]">
              {formatPrice(unitPrice(price, quantity) * quantity)}
            </span>
          )}
        </div>
        <div className="mt-1.5 flex flex-wrap items-center gap-x-3 sm:gap-x-4">
          {price && (
            <QuantityStepper
              quantity={quantity}
              onChange={(next) => onChangeQuantity(line.cartItemId, next)}
            />
          )}
          <button type="button" onClick={() => setIsReplacing(true)} className={ACTION_CLASS}>
            Замінити
          </button>
          <button type="button" onClick={() => onRemove(line.cartItemId)} className={ACTION_CLASS}>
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
