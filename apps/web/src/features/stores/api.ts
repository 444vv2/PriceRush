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
  query StoreDiscounts(
    $storeId: ID!
    $page: Int
    $limit: Int
    $filter: StoreDiscountsFilter
  ) {
    storeDiscounts(storeId: $storeId, page: $page, limit: $limit, filter: $filter) {
      total
      items {
        id
        price
        oldPrice
        discountPercent
        bulkPrice
        bulkMinQuantity
        isPromo
        cardRestricted
        collectedAt
        validUntil
        product {
          id
          name
          brand
          type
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

const STORE_FACETS_QUERY = gql`
  query StoreFacets($storeId: ID!) {
    storeFacets(storeId: $storeId) {
      minPrice
      maxPrice
      types {
        value
        count
      }
      brands {
        value
        count
      }
    }
  }
`;

export type StoreDiscountSort = "DISCOUNT" | "PRICE_ASC" | "PRICE_DESC" | "NAME";

export interface StoreDiscountsFilter {
  search?: string;
  types?: string[];
  brands?: string[];
  minPrice?: number;
  maxPrice?: number;
  minDiscount?: number;
  endingSoon?: boolean;
  sort?: StoreDiscountSort;
}

export interface FacetCount {
  value: string;
  count: number;
}

export interface StoreFacets {
  minPrice: string | null;
  maxPrice: string | null;
  types: FacetCount[];
  brands: FacetCount[];
}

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

export async function getStoreDiscounts(
  storeId: string,
  page = 1,
  limit = 20,
  filter: StoreDiscountsFilter = {},
) {
  const data = await graphqlClient.request<StoreDiscountsResponse>(
    STORE_DISCOUNTS_QUERY,
    { storeId, page, limit, filter },
  );
  return data.storeDiscounts;
}

export async function getStoreFacets(storeId: string) {
  const data = await graphqlClient.request<{ storeFacets: StoreFacets }>(
    STORE_FACETS_QUERY,
    { storeId },
  );
  return data.storeFacets;
}
