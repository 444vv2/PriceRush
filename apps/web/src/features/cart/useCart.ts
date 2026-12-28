"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  getMyCart,
  updateCartItemQuantity as updateQuantityRequest,
  replaceCartItemProduct as replaceProductRequest,
  removeCartItem as removeItemRequest,
} from "./api";
import { useCartCountStore } from "@/stores/cart-count-store";
import type { CartItem } from "./types";

interface UseCartResult {
  items: CartItem[];
  isLoading: boolean;
  error: string | null;
  /** The last change was not saved; the cart itself is shown as the server has it. */
  changeError: string | null;
  updateQuantity: (cartItemId: string, quantity: number) => Promise<void>;
  replaceProduct: (cartItemId: string, productId: string) => Promise<void>;
  removeItem: (cartItemId: string) => Promise<void>;
}

export function useCart(): UseCartResult {
  const [items, setItems] = useState<CartItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  // The line whose last change was not saved.
  const [failedItemId, setFailedItemId] = useState<string | null>(null);
  const queue = useRef<Promise<void>>(Promise.resolve());
  const waiting = useRef(0);
  const isOutOfSync = useRef(false);

  useEffect(() => {
    let isMounted = true;

    getMyCart()
      .then((data) => {
        if (isMounted) setItems(data);
      })
      .catch(() => {
        if (isMounted) setError("Не вдалося завантажити кошик.");
      })
      .finally(() => {
        if (isMounted) setIsLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, []);

  const setCartCount = useCartCountStore((state) => state.setCount);
  useEffect(() => {
    if (!isLoading && !error) setCartCount(items.length);
  }, [items.length, isLoading, error, setCartCount]);

  /** Sends changes one after another, so the last click is also the last one saved. */
  const enqueue = useCallback((cartItemId: string, change: () => Promise<void>) => {
    setFailedItemId(null);
    waiting.current++;
    queue.current = queue.current
      .then(change)
      // A later change of the same line makes up for the one that failed.
      .then(() => setFailedItemId((failed) => (failed === cartItemId ? null : failed)))
      .catch(() => {
        isOutOfSync.current = true;
        setFailedItemId(cartItemId);
      })
      .then(async () => {
        waiting.current--;
        if (waiting.current > 0 || !isOutOfSync.current) return;
        const saved = await getMyCart();
        // A click made meanwhile is newer; the cart is read again after it.
        if (waiting.current > 0) return;
        isOutOfSync.current = false;
        setItems(saved);
        setCartCount(saved.length);
      })
      // What is saved is unknown now, so do not go on showing a guess.
      .catch(() => setError("Не вдалося завантажити кошик. Оновіть сторінку."));
    return queue.current;
  }, [setCartCount]);

  const updateQuantity = useCallback(
    (cartItemId: string, quantity: number) => {
      // Shown at once, so the next click counts from the new quantity.
      setItems((prev) =>
        prev.map((item) => (item.id === cartItemId ? { ...item, quantity } : item)),
      );
      return enqueue(cartItemId, async () => {
        await updateQuantityRequest(cartItemId, quantity);
      });
    },
    [enqueue],
  );

  const replaceProduct = useCallback(
    (cartItemId: string, productId: string) =>
      enqueue(cartItemId, async () => {
        await replaceProductRequest(cartItemId, productId);
        // Two lines may have become one, so the cart is read again.
        isOutOfSync.current = true;
      }),
    [enqueue],
  );

  const removeItem = useCallback(
    (cartItemId: string) =>
      enqueue(cartItemId, async () => {
        const wasRemoved = await removeItemRequest(cartItemId);
        // If the page is closed by now, the effect that sets the number does not run.
        if (wasRemoved) useCartCountStore.setState(({ count }) => ({ count: count && count - 1 }));
        setItems((prev) => prev.filter((item) => item.id !== cartItemId));
      }),
    [enqueue],
  );

  return {
    items,
    isLoading,
    error,
    changeError: failedItemId && "Не вдалося зберегти зміну. Спробуйте ще раз.",
    updateQuantity,
    replaceProduct,
    removeItem,
  };
}
