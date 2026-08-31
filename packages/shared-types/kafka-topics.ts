export const KAFKA_TOPICS = {
  COLLECT_REQUESTS: "collect-requests",
  RAW_PRICES: "raw-prices",
  PRICE_EVENTS: "price-events",
} as const;

export type KafkaTopic = (typeof KAFKA_TOPICS)[keyof typeof KAFKA_TOPICS];
