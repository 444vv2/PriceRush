export interface CollectRequestMessage {
  retailerId: string;
  storeChain: string;
}

export interface RawPriceMessage {
  storeChain: string;
  rawName: string;
  price: string;
  oldPrice?: string;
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

export type PriceChangeType = "updated" | "dropped" | "restored";

export interface PriceEventMessage {
  productId: string;
  storeId: string;
  price: string;
  oldPrice?: string;
  discountPercent?: string;
  changeType: PriceChangeType;
  /** Last day of the promo, YYYY-MM-DD, when known. */
  validUntil?: string;
}
