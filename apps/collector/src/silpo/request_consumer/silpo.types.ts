export interface RawSilpoProduct {
  externalId: string;
  title: string;
  weight: string | null;
  price: number;
  oldPrice: number | null;
  discountPercent: number | null;
  url: string;
  imageUrl: string | null;
}
