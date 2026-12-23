"use client";

import { Notice } from "@/components/ui/Notice";
import { useFavorites } from "@/features/favorites/useFavorites";
import { FavoriteProductCard } from "@/features/favorites/components/FavoriteProductCard";

export default function FavoritesPage() {
  const { products, isLoading, error, removeItem } = useFavorites();

  if (isLoading) return <Notice>Завантаження…</Notice>;
  if (error) return <Notice isError>{error}</Notice>;

  return (
    <div className="space-y-5">
      <h1 className="font-display text-[38px] leading-none font-bold sm:text-5xl">Улюблені</h1>

      {products.length === 0 ? (
        <Notice>Поки що порожньо. Відкрийте товар і натисніть «В улюблені».</Notice>
      ) : (
        <ul className="-mx-4 overflow-hidden bg-panel sm:mx-0 sm:rounded-[14px]">
          {products.map((product) => (
            <FavoriteProductCard key={product.id} product={product} onRemove={removeItem} />
          ))}
        </ul>
      )}
    </div>
  );
}
