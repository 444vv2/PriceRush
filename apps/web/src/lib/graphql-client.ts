import { GraphQLClient, ClientError } from "graphql-request";
import { useAuthStore } from "@/stores/auth-store";
import { refreshAccessToken } from "./api-client";

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3001";

export const graphqlClient = new GraphQLClient(`${API_URL}/graphql`);

export async function graphqlRequest<T, V extends object = object>(
  query: string,
  variables?: V,
  isRetry = false,
): Promise<T> {
  const token = useAuthStore.getState().accessToken;

  try {
    return await graphqlClient.request<T>(query, variables, {
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    });
  } catch (error) {
    const isUnauthorized =
      error instanceof ClientError && error.response.status === 401;

    if (isUnauthorized && !isRetry) {
      const refreshed = await refreshAccessToken();
      if (refreshed) return graphqlRequest<T, V>(query, variables, true);
      useAuthStore.getState().clearAccessToken();
    }

    throw error;
  }
}
