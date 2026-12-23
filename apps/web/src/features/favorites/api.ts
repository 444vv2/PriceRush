import { gql } from "graphql-request";
import { graphqlRequest } from "@/lib/graphql-client";
import type { ProductWithLowestPrice } from "@/features/catalog/types";

const PRODUCT_WITH_LOWEST_PRICE_FIELDS = `
  id
  name
  brand
  imageUrl
  lowestPrice {
    price
    oldPrice
    discountPercent
    store {
      name
      chain
    }
  }
`;

const MY_FAVORITES_QUERY = gql`
  query MyFavorites {
    myFavorites {
      ${PRODUCT_WITH_LOWEST_PRICE_FIELDS}
    }
  }
`;

const IS_FAVORITED_QUERY = gql`
  query IsFavorited($productId: ID!) {
    isFavorited(productId: $productId)
  }
`;

const ADD_FAVORITE_MUTATION = gql`
  mutation AddFavorite($productId: ID!) {
    addFavorite(productId: $productId)
  }
`;

const REMOVE_FAVORITE_MUTATION = gql`
  mutation RemoveFavorite($productId: ID!) {
    removeFavorite(productId: $productId)
  }
`;

export async function getMyFavorites() {
  const data = await graphqlRequest<{ myFavorites: ProductWithLowestPrice[] }>(
    MY_FAVORITES_QUERY,
  );
  return data.myFavorites;
}

export async function getIsFavorited(productId: string) {
  const data = await graphqlRequest<
    { isFavorited: boolean },
    { productId: string }
  >(IS_FAVORITED_QUERY, { productId });
  return data.isFavorited;
}

export async function addFavorite(productId: string) {
  await graphqlRequest<{ addFavorite: boolean }, { productId: string }>(
    ADD_FAVORITE_MUTATION,
    { productId },
  );
}

export async function removeFavorite(productId: string) {
  await graphqlRequest<{ removeFavorite: boolean }, { productId: string }>(
    REMOVE_FAVORITE_MUTATION,
    { productId },
  );
}
