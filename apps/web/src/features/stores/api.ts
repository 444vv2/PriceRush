import { gql } from "graphql-request";
import { graphqlClient } from "@/lib/graphql-client";
import type { Store, DiscountPage } from "@/features/catalog/types";

const STORES_QUERY = gql`
  query Stores {
    stores {
      id
      name
      chain
      city
      address
    }
  }
`;

const STORE_DISCOUNTS_QUERY = gql`
  query StoreDiscounts($storeId: ID!, $page: Int, $limit: Int) {
    storeDiscounts(storeId: $storeId, page: $page, limit: $limit) {
      total
      items {
        id
        price
        oldPrice
        discountPercent
        isPromo
        cardRestricted
        collectedAt
        product {
          id
          name
          brand
          imageUrl
        }
        store {
          id
          name
          chain
          city
        }
      }
    }
  }
`;

interface StoresResponse {
  stores: Store[];
}

interface StoreDiscountsResponse {
  storeDiscounts: DiscountPage;
}

export async function getStores() {
  const data = await graphqlClient.request<StoresResponse>(STORES_QUERY);
  return data.stores;
}

export async function getStoreDiscounts(storeId: string, page = 1, limit = 20) {
  const data = await graphqlClient.request<StoreDiscountsResponse>(
    STORE_DISCOUNTS_QUERY,
    { storeId, page, limit },
  );
  return data.storeDiscounts;
}
