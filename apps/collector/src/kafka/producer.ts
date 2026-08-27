import 'dotenv/config';
import { Kafka } from 'kafkajs';
import { KAFKA_TOPICS } from '@pricerush/shared-types';
import type { RawPriceMessage } from '@pricerush/shared-types';

const kafka = new Kafka({
  clientId: 'pricerush-collector',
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

export async function publishRawPrices(
  messages: RawPriceMessage[],
): Promise<void> {
  await ensureConnected();

  await producer.send({
    topic: KAFKA_TOPICS.RAW_PRICES,
    messages: messages.map((msg) => ({
      key: `${msg.storeExternalId}:${msg.barcode ?? msg.rawName}`,
      value: JSON.stringify(msg),
    })),
  });
}

export async function disconnectProducer(): Promise<void> {
  if (connected) {
    await producer.disconnect();
    connected = false;
  }
}
