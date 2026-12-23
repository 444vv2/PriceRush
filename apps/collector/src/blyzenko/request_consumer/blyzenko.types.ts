export interface RawBlyzenkoProduct {
  externalId: string;
  title: string;
  description: string;
  price: number;
  oldPrice: number | null;
  discountPercent: number | null;
  imageUrl: string | null;
  /** Last day of the promo, YYYY-MM-DD. */
  validUntil: string | null;
}

/** One promo card as stored in the WordPress ACF fields of the promotions page. */
export interface BlyzenkoPromoItem {
  name_product: string;
  /** Brand, variety and pack size, e.g. "Голд, ціна за 500 г". */
  producer: string;
  product_price: string;
  sale_price: string;
  sale_period: string;
  sale_period_to: string;
  image_product: string | { url?: string } | false | null;
}

/** GET /wp-json/wp/v2/blyzenko-page/promotions */
export interface BlyzenkoPromotionsPage {
  acf: {
    /** "Акції" block. */
    sale?: BlyzenkoPromoItem[] | false;
    /** "Раптово вигідні" block. */
    sale_suddenly?: BlyzenkoPromoItem[] | false;
  };
}
