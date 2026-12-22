import { gql } from "graphql-request";
import { graphqlRequest } from "@/lib/graphql-client";
import type { CartItem } from "./types";

const CART_ITEM_FIELDS = `
  id
  quantity
  productId
  product {
    id
    name
    brand
    imageUrl
  }
`;

const MY_CART_QUERY = gql`
  query MyCart {
    myCart {
      ${CART_ITEM_FIELDS}
    }
  }
`;

const ADD_TO_CART_MUTATION = gql`
  mutation AddToCart($productId: ID!, $quantity: Int) {
    addToCart(productId: $productId, quantity: $quantity) {
      ${CART_ITEM_FIELDS}
    }
  }
`;

const UPDATE_QUANTITY_MUTATION = gql`
  mutation UpdateCartItemQuantity($cartItemId: ID!, $quantity: Int!) {
    updateCartItemQuantity(cartItemId: $cartItemId, quantity: $quantity) {
      id
      quantity
    }
  }
`;

const REPLACE_PRODUCT_MUTATION = gql`
  mutation ReplaceCartItemProduct($cartItemId: ID!, $productId: ID!) {
    replaceCartItemProduct(cartItemId: $cartItemId, productId: $productId) {
      ${CART_ITEM_FIELDS}
    }
  }
`;

const REMOVE_ITEM_MUTATION = gql`
  mutation RemoveCartItem($cartItemId: ID!) {
    removeCartItem(cartItemId: $cartItemId)
  }
`;

export async function getMyCart() {
  const data = await graphqlRequest<{ myCart: CartItem[] }>(MY_CART_QUERY);
  return data.myCart;
}

export async function addToCart(productId: string, quantity = 1) {
  const data = await graphqlRequest<
    { addToCart: CartItem },
    { productId: string; quantity: number }
  >(ADD_TO_CART_MUTATION, { productId, quantity });
  return data.addToCart;
}

export async function updateCartItemQuantity(
  cartItemId: string,
  quantity: number,
) {
  const data = await graphqlRequest<
    { updateCartItemQuantity: Pick<CartItem, "id" | "quantity"> },
    { cartItemId: string; quantity: number }
  >(UPDATE_QUANTITY_MUTATION, { cartItemId, quantity });
  return data.updateCartItemQuantity;
}

export async function replaceCartItemProduct(
  cartItemId: string,
  productId: string,
) {
  const data = await graphqlRequest<
    { replaceCartItemProduct: CartItem },
    { cartItemId: string; productId: string }
  >(REPLACE_PRODUCT_MUTATION, { cartItemId, productId });
  return data.replaceCartItemProduct;
}

export async function removeCartItem(cartItemId: string) {
  const data = await graphqlRequest<
    { removeCartItem: boolean },
    { cartItemId: string }
  >(REMOVE_ITEM_MUTATION, { cartItemId });
  return data.removeCartItem;
}
