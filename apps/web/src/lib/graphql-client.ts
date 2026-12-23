import { GraphQLClient, ClientError } from "graphql-request";
import { useAuthStore } from "@/stores/auth-store";
import { endSession, refreshAccessToken } from "./api-client";
import { API_URL } from "./api-url";


// The client accepts only absolute addresses. Requests run in the browser.
const ORIGIN = typeof window === "undefined" ? "" : window.location.origin;

export const graphqlClient = new GraphQLClient(`${ORIGIN}${API_URL}/graphql`);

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
    // Apollo reports an expired token as HTTP 200 with an UNAUTHENTICATED
    // error, so the status code alone never triggered a refresh.
    const isUnauthorized =
      error instanceof ClientError &&
      (error.response.status === 401 ||
        (error.response.errors ?? []).some(
          (e) => e.extensions?.code === "UNAUTHENTICATED",
        ));

    if (isUnauthorized && !isRetry) {
      const refreshed = await refreshAccessToken();
      if (refreshed) return graphqlRequest<T, V>(query, variables, true);
      if (token) endSession();
    }

    throw error;
  }
}
