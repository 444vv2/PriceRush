import { gql } from "graphql-request";
import { graphqlClient } from "@/lib/graphql-client";
import type { Price, Product } from "@/features/catalog/types";

const PRICE_FIELDS = `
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
`;

const PRICE_COMPARISON_QUERY = gql`
  query PriceComparison($productId: ID!) {
    product(id: $productId) {
      id
      name
      brand
      imageUrl
    }
    priceComparison(productId: $productId) {
      ${PRICE_FIELDS}
    }
  }
`;

interface PriceComparisonResponse {
  /** Known even when no chain sells the product now. */
  product: Product | null;
  priceComparison: Price[];
}

export async function getPriceComparison(productId: string) {
  const data = await graphqlClient.request<PriceComparisonResponse>(
    PRICE_COMPARISON_QUERY,
    { productId },
  );
  return data;
}

export async function getPriceComparisonBatch(
  productIds: string[],
): Promise<Record<string, Price[]>> {
  if (productIds.length === 0) return {};

  const variableDeclarations = productIds
    .map((_, index) => `$productId${index}: ID!`)
    .join(", ");
  const fieldSelections = productIds
    .map(
      (_, index) =>
        `p${index}: priceComparison(productId: $productId${index}) { ${PRICE_FIELDS} }`,
    )
    .join("\n");

  const query = gql`
    query PriceComparisonBatch(${variableDeclarations}) {
      ${fieldSelections}
    }
  `;

  const variables = Object.fromEntries(
    productIds.map((id, index) => [`productId${index}`, id]),
  );

  const data = await graphqlClient.request<Record<string, Price[]>>(
    query,
    variables,
  );

  return Object.fromEntries(
    productIds.map((id, index) => [id, data[`p${index}`]]),
  );
}

export type PriceHistoryPeriod = "WEEK" | "MONTH" | "YEAR";

export interface PricePoint {
  date: string;
  averagePrice: string;
}

const PRICE_HISTORY_QUERY = gql`
  query PriceHistory($productId: ID!, $period: PriceHistoryPeriod!) {
    priceHistory(productId: $productId, period: $period) {
      date
      averagePrice
    }
  }
`;

export async function getPriceHistory(
  productId: string,
  period: PriceHistoryPeriod,
) {
  const data = await graphqlClient.request<
    { priceHistory: PricePoint[] },
    { productId: string; period: PriceHistoryPeriod }
  >(PRICE_HISTORY_QUERY, { productId, period });
  return data.priceHistory;
}
