export interface RawBlyzenkoProduct {
  externalId: string;
  title: string;
  description: string;
  price: number;
  oldPrice: number | null;
  discountPercent: number | null;
  imageUrl: string | null;
}
