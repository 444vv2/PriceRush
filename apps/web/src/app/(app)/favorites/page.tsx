"use client";

import { Notice } from "@/components/ui/Notice";
import { PageTitle } from "@/components/ui/PageTitle";
import { useFavorites } from "@/features/favorites/useFavorites";
import { FavoriteProductCard } from "@/features/favorites/components/FavoriteProductCard";

export default function FavoritesPage() {
  const { products, isLoading, error, removeItem } = useFavorites();

  if (isLoading) return <Notice>Завантаження…</Notice>;
  if (error) return <Notice isError>{error}</Notice>;

  return (
    <div className="space-y-8">
      <PageTitle>Улюблені</PageTitle>

      {products.length === 0 ? (
        <Notice>Поки що порожньо. Відкрийте товар і натисніть «В улюблені».</Notice>
      ) : (
        <ul>
          {products.map((product) => (
            <FavoriteProductCard key={product.id} product={product} onRemove={removeItem} />
          ))}
        </ul>
      )}
    </div>
  );
}
