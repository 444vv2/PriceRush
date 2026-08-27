export interface CollectRequestMessage {
  retailerId: string;
  storeChain: string;
  storeExternalId: string;
}

export interface RawPriceMessage {
  storeChain: string;
  storeExternalId: string;
  rawName: string;
  price: string;
  oldPrice?: string;
  barcode?: string;
  category?: string;
  imageUrl?: string;
  sourceUrl?: string;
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
}
