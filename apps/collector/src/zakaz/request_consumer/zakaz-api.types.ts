export interface ZakazDiscount {
  status: boolean;
  value: number;
  old_price: number | null;
  /** Last day of the promo, YYYY-MM-DD. */
  due_date: string | null;
  display_value: boolean;
}

export interface ZakazProduct {
  ean: string | null;
  sku: string;
  title: string;
  /** 'kg' means `price` is per kilogram. */
  unit: 'pcs' | 'kg' | string;
  price: number;
  discount: ZakazDiscount;
  category_id: string | null;
  img: { s350x350?: string } | null;
  web_url?: string;
  producer?: { trademark?: string | null } | null;
}

export interface ZakazPromotionsResponse {
  count: number;
  results: ZakazProduct[];
}
