/** Top-level product types used to filter a store's products. */
export const PRODUCT_TYPES = [
  "produce",
  "meat_fish",
  "dairy_eggs",
  "bakery",
  "grocery",
  "sweets_snacks",
  "drinks",
  "alcohol",
  "frozen",
  "household",
  "personal_care",
  "baby",
  "pets",
  "toys",
  "clothing",
  "home_holiday",
  "other",
] as const;

export type ProductType = (typeof PRODUCT_TYPES)[number];
