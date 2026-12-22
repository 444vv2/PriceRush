"use client";

import { useState } from "react";
import Image from "next/image";
import type { StoreCartLine } from "../aggregate";
import { QuantityStepper } from "./QuantityStepper";
import { ReplaceProductModal } from "./ReplaceProductModal";

interface CartLineRowProps {
  line: StoreCartLine;
  onChangeQuantity: (cartItemId: string, quantity: number) => void;
  onReplace: (cartItemId: string, productId: string) => void;
  onRemove: (cartItemId: string) => void;
}

export function CartLineRow({
  line,
  onChangeQuantity,
  onReplace,
  onRemove,
}: CartLineRowProps) {
  const [isReplacing, setIsReplacing] = useState(false);

  const handleReplace = (productId: string) => {
    onReplace(line.cartItemId, productId);
    setIsReplacing(false);
  };

  return (
    <li className="flex items-center gap-4 px-4 py-3">
      <ProductThumbnail
        imageUrl={line.product.imageUrl}
        name={line.product.name}
      />

      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-medium">{line.product.name}</p>
        {line.product.brand && (
          <p className="text-xs text-gray-500">{line.product.brand}</p>
        )}
        {!line.price && (
          <p className="text-xs text-red-500">No price available</p>
        )}
      </div>

      <PriceBlock line={line} />

      <QuantityStepper
        quantity={line.quantity}
        onChange={(quantity) => onChangeQuantity(line.cartItemId, quantity)}
      />

      <div className="flex flex-col items-end gap-1 text-xs">
        <button
          type="button"
          onClick={() => setIsReplacing(true)}
          className="text-gray-500 hover:text-gray-800"
        >
          Change product
        </button>
        <button
          type="button"
          onClick={() => onRemove(line.cartItemId)}
          className="text-red-500 hover:text-red-700"
        >
          Delete
        </button>
      </div>

      {isReplacing && (
        <ReplaceProductModal
          onSelect={handleReplace}
          onClose={() => setIsReplacing(false)}
        />
      )}
    </li>
  );
}

interface ProductThumbnailProps {
  imageUrl: string | null;
  name: string;
}

function ProductThumbnail({ imageUrl, name }: ProductThumbnailProps) {
  if (!imageUrl) {
    return <div className="h-12 w-12 shrink-0 rounded-md bg-gray-100" />;
  }

  return (
    <Image
      src={imageUrl}
      alt={name}
      width={48}
      height={48}
      className="h-12 w-12 shrink-0 rounded-md object-cover"
    />
  );
}

function PriceBlock({ line }: { line: StoreCartLine }) {
  if (!line.price) {
    return <span className="w-20 text-right text-sm text-gray-300">—</span>;
  }

  return (
    <div className="w-20 text-right">
      <p className="text-sm font-semibold">{line.price.price} грн</p>
      {line.price.oldPrice && (
        <p className="text-xs text-gray-400 line-through">
          {line.price.oldPrice} грн
        </p>
      )}
    </div>
  );
}
