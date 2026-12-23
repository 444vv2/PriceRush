"use client";

import { Button } from "@/components/ui/Button";
import { HeartIcon } from "@/components/layout/nav-icons";
import { cn } from "@/lib/cn";
import { useFavorite } from "../useFavorite";

export function FavoriteButton({ productId }: { productId: string }) {
  const { isFavorited, isLoading, toggle } = useFavorite(productId);

  return (
    <Button variant="outline" onClick={toggle} disabled={isLoading} aria-pressed={isFavorited}>
      <HeartIcon
        aria-hidden="true"
        className={cn("h-5 w-5", isFavorited && "fill-accent text-accent")}
      />
      {isFavorited ? "В улюблених" : "В улюблені"}
    </Button>
  );
}
