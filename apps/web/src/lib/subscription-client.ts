import { createClient, Client } from "graphql-ws";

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
    const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001";
    const wsUrl =
      process.env.NEXT_PUBLIC_WS_URL ||
      apiUrl.replace(/^http/, "ws") + "/graphql";

    client = createClient({
      url: wsUrl,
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
