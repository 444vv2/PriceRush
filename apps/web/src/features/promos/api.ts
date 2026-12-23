import { gql } from "graphql-request";
import { graphqlClient } from "@/lib/graphql-client";
import type { DiscountPage } from "@/features/catalog/types";

/** Current promos of one store that end on one day; date is null when unknown. */
export interface PromoDay {
  storeId: string;
  date: string | null;
  count: number;
}

const PROMO_CALENDAR_QUERY = gql`
  query PromoCalendar {
    promoCalendar {
      storeId
      date
      count
    }
  }
`;

const PROMOS_ENDING_ON_QUERY = gql`
  query PromosEndingOn($date: String!, $storeIds: [ID!], $page: Int!, $limit: Int!) {
    promosEndingOn(date: $date, storeIds: $storeIds, page: $page, limit: $limit) {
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

export async function getPromoCalendar() {
  const data = await graphqlClient.request<{ promoCalendar: PromoDay[] }>(
    PROMO_CALENDAR_QUERY,
  );
  return data.promoCalendar;
}

export async function getPromosEndingOn(
  date: string,
  storeIds: string[],
  page: number,
  limit: number,
) {
  const data = await graphqlClient.request<{ promosEndingOn: DiscountPage }>(
    PROMOS_ENDING_ON_QUERY,
    { date, storeIds, page, limit },
  );
  return data.promosEndingOn;
}
