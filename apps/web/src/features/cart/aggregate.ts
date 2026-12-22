import type { Price } from "@/features/catalog/types";
import type { CartItem } from "./types";

export interface StoreCartLine {
  cartItemId: string;
  quantity: number;
  product: CartItem["product"];
  price: Price | null;
}

export interface StoreCartSummary {
  storeId: string;
  storeName: string;
  storeChain: string;
  totalPrice: number;
  matchedItemCount: number;
  totalItemCount: number;
  lines: StoreCartLine[];
}

export function buildStoreSummaries(
  cartItems: CartItem[],
  pricesByProduct: Record<string, Price[]>,
): StoreCartSummary[] {
  const summariesByStoreId = new Map<string, StoreCartSummary>();

  for (const item of cartItems) {
    const pricesForItem = pricesByProduct[item.productId] ?? [];

    for (const price of pricesForItem) {
      const summary = getOrCreateSummary(
        summariesByStoreId,
        price,
        cartItems.length,
      );
      summary.totalPrice += Number(price.price) * item.quantity;
      summary.matchedItemCount += 1;
      summary.lines.push({
        cartItemId: item.id,
        quantity: item.quantity,
        product: item.product,
        price,
      });
    }
  }

  addMissingLines(summariesByStoreId, cartItems);

  return Array.from(summariesByStoreId.values()).sort(
    (a, b) => a.totalPrice - b.totalPrice,
  );
}

function getOrCreateSummary(
  summariesByStoreId: Map<string, StoreCartSummary>,
  price: Price,
  totalItemCount: number,
): StoreCartSummary {
  const existing = summariesByStoreId.get(price.store.id);
  if (existing) return existing;

  const created: StoreCartSummary = {
    storeId: price.store.id,
    storeName: price.store.name,
    storeChain: price.store.chain,
    totalPrice: 0,
    matchedItemCount: 0,
    totalItemCount,
    lines: [],
  };
  summariesByStoreId.set(price.store.id, created);
  return created;
}

function addMissingLines(
  summariesByStoreId: Map<string, StoreCartSummary>,
  cartItems: CartItem[],
) {
  for (const summary of summariesByStoreId.values()) {
    const matchedProductIds = new Set(
      summary.lines.map((line) => line.product.id),
    );

    for (const item of cartItems) {
      if (!matchedProductIds.has(item.productId)) {
        summary.lines.push({
          cartItemId: item.id,
          quantity: item.quantity,
          product: item.product,
          price: null,
        });
      }
    }
  }
}
