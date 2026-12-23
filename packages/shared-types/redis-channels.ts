export const REDIS_CHANNELS = {
  PRICE_UPDATES: "prices:updates",
} as const;

export interface PriceUpdatePubSubPayload {
  id: string;
  productId: string;
  storeId: string;
  price: string;
  oldPrice?: string | null;
  discountPercent?: string | null;
  bulkPrice?: string | null;
  bulkMinQuantity?: number | null;
  isPromo: boolean;
  cardRestricted: boolean;
  collectedAt: string;
  /** YYYY-MM-DD */
  validUntil?: string | null;
}
