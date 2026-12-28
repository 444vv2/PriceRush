import { Injectable, OnModuleDestroy } from '@nestjs/common';
import { Kafka, Producer, ProducerRecord } from 'kafkajs';
import { KAFKA_TOPICS } from '@pricerush/shared-types';
import type {
  CollectRequestMessage,
  PriceEventMessage,
} from '@pricerush/shared-types';

@Injectable()
export class KafkaProducerService implements OnModuleDestroy {
  private readonly kafka = new Kafka({
    clientId: 'pricerush-api',
    brokers: [process.env.KAFKA_BROKERS ?? 'localhost:9092'],
  });

  private readonly producer: Producer = this.kafka.producer();

  async onModuleDestroy(): Promise<void> {
    await this.producer.disconnect();
  }

  /**
   * Connects here, not at start: search, prices and sign-in must work while Kafka
   * is still starting. Without an open connection connect() makes a new one.
   */
  private async send(record: ProducerRecord): Promise<void> {
    await this.producer.connect();
    await this.producer.send(record);
  }

  async publishPriceEvents(events: PriceEventMessage[]): Promise<void> {
    if (events.length === 0) return;
    await this.send({
      topic: KAFKA_TOPICS.PRICE_EVENTS,
      messages: events.map((event) => ({
        key: `${event.storeId}:${event.productId}`,
        value: JSON.stringify(event),
      })),
    });
  }

  async publishCollectRequest(message: CollectRequestMessage): Promise<void> {
    await this.send({
      topic: KAFKA_TOPICS.COLLECT_REQUESTS,
      messages: [
        {
          key: `${message.retailerId}:${message.storeChain}`,
          value: JSON.stringify(message),
        },
      ],
    });
  }
}
