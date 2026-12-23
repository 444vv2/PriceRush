import { gql } from "graphql-request";
import { graphqlRequest } from "@/lib/graphql-client";
import type { ProductWithLowestPrice } from "@/features/catalog/types";

export interface PriceAlert {
  id: string;
  /** null: any price drop triggers the alert. */
  targetPrice: string | null;
  product: Pick<ProductWithLowestPrice, "id" | "name" | "imageUrl" | "lowestPrice">;
}

const ALERT_FIELDS = `
  id
  targetPrice
  product {
    id
    name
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
`;

const MY_ALERTS_QUERY = gql`
  query MyAlerts {
    myAlerts {
      ${ALERT_FIELDS}
    }
  }
`;

const CREATE_ALERT_MUTATION = gql`
  mutation CreatePriceAlert($productId: ID!, $targetPrice: Decimal) {
    createPriceAlert(productId: $productId, targetPrice: $targetPrice) {
      ${ALERT_FIELDS}
    }
  }
`;

const DELETE_ALERT_MUTATION = gql`
  mutation DeletePriceAlert($id: ID!) {
    deletePriceAlert(id: $id)
  }
`;

export async function getMyAlerts() {
  const data = await graphqlRequest<{ myAlerts: PriceAlert[] }>(MY_ALERTS_QUERY);
  return data.myAlerts;
}

/** Replaces the existing alert on the product, if there is one. */
export async function savePriceAlert(
  productId: string,
  targetPrice: string | null,
) {
  const data = await graphqlRequest<
    { createPriceAlert: PriceAlert },
    { productId: string; targetPrice: string | null }
  >(CREATE_ALERT_MUTATION, { productId, targetPrice });
  return data.createPriceAlert;
}

export async function deletePriceAlert(id: string) {
  await graphqlRequest<{ deletePriceAlert: boolean }, { id: string }>(
    DELETE_ALERT_MUTATION,
    { id },
  );
}
