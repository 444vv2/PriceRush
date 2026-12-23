"use client";

import { useFavorite } from "../useFavorite";
import { HeartIcon } from "@/components/layout/nav-icons";

interface FavoriteButtonProps {
  productId: string;
}

export function FavoriteButton({ productId }: FavoriteButtonProps) {
  const { isFavorited, isLoading, toggle } = useFavorite(productId);

  return (
    <button
      type="button"
      onClick={toggle}
      disabled={isLoading}
      aria-pressed={isFavorited}
      className={`flex items-center gap-2 rounded-md border px-3 py-1.5 text-sm transition disabled:opacity-50 ${
        isFavorited
          ? "border-red-200 bg-red-50 text-red-600"
          : "border-gray-200 text-gray-600 hover:border-red-200"
      }`}
    >
      <HeartIcon
        className={
          isFavorited
            ? "h-4 w-4 fill-red-500 text-red-500"
            : "h-4 w-4 text-gray-400"
        }
      />
      {isFavorited ? "In favorites" : "Add to favorites"}
    </button>
  );
}
