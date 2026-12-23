import 'dotenv/config';
import { Kafka } from 'kafkajs';
import { KAFKA_TOPICS } from '@pricerush/shared-types';
import type { PriceEventMessage } from '@pricerush/shared-types';
import process from 'process';

const kafka = new Kafka({
  clientId: 'pricerush-normalizer',
  brokers: [process.env.KAFKA_BROKERS ?? 'localhost:9092'],
});

const producer = kafka.producer();
let connected = false;

async function ensureConnected(): Promise<void> {
  if (!connected) {
    await producer.connect();
    connected = true;
  }
}

export async function publishPriceEvent(
  event: PriceEventMessage,
): Promise<void> {
  await ensureConnected();

  await producer.send({
    topic: KAFKA_TOPICS.PRICE_EVENTS,
    messages: [
      {
        key: `${event.storeId}:${event.productId}`,
        value: JSON.stringify(event),
      },
    ],
  });
}

export async function disconnectProducer(): Promise<void> {
  if (connected) {
    await producer.disconnect();
    connected = false;
  }
}
