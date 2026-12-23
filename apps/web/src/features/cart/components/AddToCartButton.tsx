"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { CartIcon } from "@/components/layout/nav-icons";
import { useCartCountStore } from "@/stores/cart-count-store";
import { addToCart } from "../api";

type Status = "idle" | "loading" | "added" | "error";

const RESET_DELAY_MS = 1500;

const LABELS: Record<Exclude<Status, "loading">, string> = {
  idle: "Додати в кошик",
  added: "Додано ✓",
  error: "Не вдалося додати",
};

export function AddToCartButton({ productId }: { productId: string }) {
  const [status, setStatus] = useState<Status>("idle");
  const refreshCartCount = useCartCountStore((state) => state.refresh);

  const handleClick = async () => {
    setStatus("loading");
    try {
      await addToCart(productId);
      setStatus("added");
      void refreshCartCount();
    } catch {
      setStatus("error");
    }
    setTimeout(() => setStatus("idle"), RESET_DELAY_MS);
  };

  return (
    <Button onClick={handleClick} isLoading={status === "loading"} className="min-w-52">
      <CartIcon aria-hidden="true" className="h-5 w-5" />
      <span aria-live="polite">{LABELS[status === "loading" ? "idle" : status]}</span>
    </Button>
  );
}
