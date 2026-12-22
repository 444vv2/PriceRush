export interface Store {
  id: string;
  name: string;
  chain: string;
  city: string;
  address: string | null;
}

export interface Product {
  id: string;
  name: string;
  brand: string | null;
  category: string | null;
  imageUrl: string | null;
  barcode: string | null;
}

export interface Price {
  id: string;
  price: string;
  oldPrice: string | null;
  discountPercent: string | null;
  isPromo: boolean;
  cardRestricted: boolean;
  collectedAt: string;
  store: Store;
  product: Product;
}

export interface ProductWithLowestPrice extends Product {
  lowestPrice:
    | (Pick<Price, "price" | "oldPrice" | "discountPercent"> & {
        store: Pick<Store, "name" | "chain">;
      })
    | null;
}

export interface DiscountPage {
  items: Price[];
  total: number;
}
