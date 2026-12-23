import { create } from "zustand";
import { getMyCart } from "@/features/cart/api";

interface CartCountState {
  /** null until the cart is loaded for the first time. */
  count: number | null;
  setCount: (count: number) => void;
  refresh: () => Promise<void>;
}

/** Number of products in the cart, shown in the navigation. */
export const useCartCountStore = create<CartCountState>()((set) => ({
  count: null,
  setCount: (count) => set({ count }),
  refresh: () =>
    getMyCart()
      .then((items) => set({ count: items.length }))
      // The number is a hint: without it the navigation still works.
      .catch(() => undefined),
}));
