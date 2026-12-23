import { gql } from "graphql-request";
import { graphqlClient } from "@/lib/graphql-client";
import type { ProductWithLowestPrice } from "@/features/catalog/types";

const SEARCH_PRODUCTS_QUERY = gql`
  query SearchProducts($query: String!, $limit: Int) {
    searchProducts(query: $query, limit: $limit) {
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
    }
  }
`;

interface SearchProductsResponse {
  searchProducts: ProductWithLowestPrice[];
}

/** A full list of this length means there may be more matches. */
export const SEARCH_LIMIT = 30;

export async function searchProducts(query: string) {
  const data = await graphqlClient.request<SearchProductsResponse>(
    SEARCH_PRODUCTS_QUERY,
    { query, limit: SEARCH_LIMIT },
  );
  return data.searchProducts;
}
