export interface CollectRequestMessage {
  retailerId: string;
  storeChain: string;
}

export interface RawPriceMessage {
  storeChain: string;
  rawName: string;
  price: string;
  oldPrice?: string;
  /** Price of one piece when at least bulkMinQuantity are bought. */
  bulkPrice?: string;
  bulkMinQuantity?: number;
  barcode?: string;
  /** Trademark as the retailer states it (zakaz.ua producer.trademark). */
  brand?: string;
  category?: string;
  imageUrl?: string;
  sourceUrl?: string;
  /** Last day of the promo, YYYY-MM-DD, when the retailer publishes it. */
  validUntil?: string;
  scrapedAt: string;
}

export type PriceChangeType = "updated" | "dropped" | "restored" | "unchanged";

/** Sent for every collected price, changed or not. */
export interface PriceEventMessage {
  productId: string;
  storeId: string;
  price: string;
  /** Regular price the discount is counted from, when there is one. */
  oldPrice?: string;
  /** Price of one piece when at least bulkMinQuantity are bought. */
  bulkPrice?: string;
  bulkMinQuantity?: number;
  changeType: PriceChangeType;
  /** Last day of the promo, YYYY-MM-DD, when known. */
  validUntil?: string;
  /** When a collection last saw the offer, ISO. */
  seenAt?: string;
  /** Only this alert is meant: its owner has just saved it. */
  alertId?: string;
}
