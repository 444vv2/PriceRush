"use client";

import { useCallback, useEffect, useState } from "react";
import {
  getMyCart,
  addToCart as addToCartRequest,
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
  addItem: (productId: string, quantity?: number) => Promise<void>;
  updateQuantity: (cartItemId: string, quantity: number) => Promise<void>;
  replaceProduct: (cartItemId: string, productId: string) => Promise<void>;
  removeItem: (cartItemId: string) => Promise<void>;
}

export function useCart(): UseCartResult {
  const [items, setItems] = useState<CartItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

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

  const addItem = useCallback(async (productId: string, quantity = 1) => {
    const item = await addToCartRequest(productId, quantity);
    setItems((prev) => {
      const withoutExisting = prev.filter(
        (existing) => existing.id !== item.id,
      );
      return [...withoutExisting, item];
    });
  }, []);

  const updateQuantity = useCallback(
    async (cartItemId: string, quantity: number) => {
      const updated = await updateQuantityRequest(cartItemId, quantity);
      setItems((prev) =>
        prev.map((item) =>
          item.id === cartItemId
            ? { ...item, quantity: updated.quantity }
            : item,
        ),
      );
    },
    [],
  );

  const replaceProduct = useCallback(
    async (cartItemId: string, productId: string) => {
      const updated = await replaceProductRequest(cartItemId, productId);
      setItems((prev) =>
        prev.map((item) => (item.id === cartItemId ? updated : item)),
      );
    },
    [],
  );

  const removeItem = useCallback(async (cartItemId: string) => {
    await removeItemRequest(cartItemId);
    setItems((prev) => prev.filter((item) => item.id !== cartItemId));
  }, []);

  return {
    items,
    isLoading,
    error,
    addItem,
    updateQuantity,
    replaceProduct,
    removeItem,
  };
}
