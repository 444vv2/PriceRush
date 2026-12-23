import { createClient, Client } from "graphql-ws";
import { API_URL } from "./api-url";

let client: Client | null = null;

export function getSubscriptionClient(): Client {
  if (typeof window === "undefined") {
    return {
      subscribe: () => () => {},
      dispose: () => {},
      terminate: () => {},
      on: () => () => {},
    } as unknown as Client;
  }

  if (!client) {
    const wsOrigin = window.location.origin.replace(/^http/, "ws");

    client = createClient({
      url: `${wsOrigin}${API_URL}/graphql`,
      retryAttempts: 10,
      shouldRetry: () => true,
    });
  }

  return client;
}

export function subscribeGraphQL<T>(
  query: string,
  variables: Record<string, unknown>,
  onData: (data: T) => void,
  onError?: (err: unknown) => void,
): () => void {
  if (typeof window === "undefined") {
    return () => {};
  }

  const subClient = getSubscriptionClient();

  const unsubscribe = subClient.subscribe(
    {
      query,
      variables,
    },
    {
      next: (val) => {
        if (val.data) {
          onData(val.data as T);
        }
      },
      error: (err) => {
        console.warn("[GraphQL Subscription Error]:", err);
        onError?.(err);
      },
      complete: () => {},
    },
  );

  return unsubscribe;
}
