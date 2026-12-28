"use client";

import { Button } from "@/components/ui/Button";
import { useFavorite } from "../useFavorite";

export function FavoriteButton({ productId }: { productId: string }) {
  const { isFavorited, isLoading, toggle } = useFavorite(productId);

  return (
    <Button variant="outline" onClick={toggle} disabled={isLoading} aria-pressed={isFavorited}>
      {isFavorited ? "В улюблених" : "В улюблені"}
    </Button>
  );
}
