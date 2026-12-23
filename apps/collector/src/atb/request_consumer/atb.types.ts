export interface RawAtbProduct {
  externalId: string;
  title: string;
  price: number;
  oldPrice: number | null;
  discountPercent: number | null;
  url: string;
  categorySlug?: string;
  imageUrl?: string;
  /** Last day of the promo, YYYY-MM-DD. */
  validUntil?: string;
}
