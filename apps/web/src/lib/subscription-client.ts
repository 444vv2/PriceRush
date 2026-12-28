import { createClient, Client } from "graphql-ws";
import { API_URL } from "./api-url";

const MAX_RETRY_WAIT_MS = 30_000;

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
      // A laptop may sleep for hours; the page must come back to life after that.
      retryAttempts: Infinity,
      retryWait: (retries) =>
        new Promise((resolve) =>
          setTimeout(resolve, Math.min(1000 * 2 ** retries, MAX_RETRY_WAIT_MS) + Math.random() * 1000),
        ),
      shouldRetry: () => true,
    });
  }

  return client;
}

export function subscribeGraphQL<T>(
  query: string,
  variables: Record<string, unknown>,
  onData: (data: T) => void,
  /** The connection was lost and is back: updates sent meanwhile did not arrive. */
  onReconnect?: () => void,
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
      },
      complete: () => {},
    },
  );

  const stopListening = subClient.on("connected", (_socket, _payload, wasRetry) => {
    if (wasRetry) onReconnect?.();
  });

  return () => {
    stopListening();
    unsubscribe();
  };
}
