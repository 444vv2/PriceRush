export interface CartProduct {
  id: string;
  name: string;
  brand: string | null;
  imageUrl: string | null;
}

export interface CartItem {
  id: string;
  productId: string;
  quantity: number;
  product: CartProduct;
}
