"use client";

import { useState } from "react";
import { addToCart } from "../api";

interface AddToCartButtonProps {
  productId: string;
}

type Status = "idle" | "loading" | "added" | "error";

const RESET_DELAY_MS = 1500;

export function AddToCartButton({ productId }: AddToCartButtonProps) {
  const [status, setStatus] = useState<Status>("idle");

  const handleClick = async () => {
    setStatus("loading");
    try {
      await addToCart(productId);
      setStatus("added");
      setTimeout(() => setStatus("idle"), RESET_DELAY_MS);
    } catch {
      setStatus("error");
      setTimeout(() => setStatus("idle"), RESET_DELAY_MS);
    }
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      disabled={status === "loading"}
      className="rounded-md bg-green-600 px-4 py-1.5 text-sm font-medium text-white transition hover:bg-green-700 disabled:opacity-60"
    >
      {buttonLabel(status)}
    </button>
  );
}

function buttonLabel(status: Status): string {
  switch (status) {
    case "loading":
      return "loading...";
    case "added":
      return "Added ✓";
    case "error":
      return "Error";
    default:
      return "Add to Cart";
  }
}
