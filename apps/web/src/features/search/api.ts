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

export async function searchProducts(query: string, limit = 8) {
  const data = await graphqlClient.request<SearchProductsResponse>(
    SEARCH_PRODUCTS_QUERY,
    { query, limit },
  );
  return data.searchProducts;
}
