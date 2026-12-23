"use client";

import { useFavorites } from "@/features/favorites/useFavorites";
import { FavoriteProductCard } from "@/features/favorites/components/FavoriteProductCard";

export default function FavoritesPage() {
  const { products, isLoading, error, removeItem } = useFavorites();

  if (isLoading) {
    return <p className="p-6 text-sm text-gray-500">Loading…</p>;
  }

  if (error) {
    return <p className="p-6 text-sm text-red-600">{error}</p>;
  }

  if (products.length === 0) {
    return (
      <p className="p-6 text-sm text-gray-500">The list of favorite products is empty.</p>
    );
  }

  return (
    <div className="space-y-4 p-4 sm:p-6">
      <h1 className="text-lg font-semibold">Favorite Products</h1>

      <div className="space-y-3">
        {products.map((product) => (
          <FavoriteProductCard
            key={product.id}
            product={product}
            onRemove={removeItem}
          />
        ))}
      </div>
    </div>
  );
}
