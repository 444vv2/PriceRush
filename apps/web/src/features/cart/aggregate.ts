import type { Price } from "@/features/catalog/types";
import { unitPrice } from "@/lib/format";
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
      summary.totalPrice += unitPrice(price, item.quantity) * item.quantity;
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

  // By total alone a chain with one product out of six would look the cheapest.
  return Array.from(summariesByStoreId.values()).sort(
    (a, b) =>
      b.matchedItemCount - a.matchedItemCount || a.totalPrice - b.totalPrice,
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
  // Keep the order of the cart: a missing product stays in its place.
  const position = new Map(cartItems.map((item, index) => [item.id, index]));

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
    summary.lines.sort(
      (a, b) => position.get(a.cartItemId)! - position.get(b.cartItemId)!,
    );
  }
}
