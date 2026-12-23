export interface RawSilpoProduct {
  externalId: string;
  title: string;
  weight: string | null;
  price: number;
  oldPrice: number | null;
  discountPercent: number | null;
  /** "71.90 грн від 2 шт": the price of one piece when at least minQuantity are bought. */
  bulk: { price: number; minQuantity: number } | null;
  url: string;
  imageUrl: string | null;
}
