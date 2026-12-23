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
  /** One of PRODUCT_TYPES; only requested by the store page. */
  type?: string;
  imageUrl: string | null;
  barcode: string | null;
}

export interface Price {
  id: string;
  price: string;
  oldPrice: string | null;
  discountPercent: string | null;
  /** Price of one piece when at least bulkMinQuantity are bought; `price` is for one. */
  bulkPrice?: string | null;
  bulkMinQuantity?: number | null;
  isPromo: boolean;
  cardRestricted: boolean;
  collectedAt: string;
  /** Last day of the promo, YYYY-MM-DD. */
  validUntil?: string | null;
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
