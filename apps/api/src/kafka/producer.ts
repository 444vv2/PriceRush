import { Injectable, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { Kafka, Producer } from 'kafkajs';
import { KAFKA_TOPICS } from '@pricerush/shared-types';
import type {
  CollectRequestMessage,
  PriceEventMessage,
} from '@pricerush/shared-types';

@Injectable()
export class KafkaProducerService implements OnModuleInit, OnModuleDestroy {
  private readonly kafka = new Kafka({
    clientId: 'pricerush-api',
    brokers: [process.env.KAFKA_BROKERS ?? 'localhost:9092'],
  });

  private readonly producer: Producer = this.kafka.producer();

  async onModuleInit(): Promise<void> {
    await this.producer.connect();
  }

  async onModuleDestroy(): Promise<void> {
    await this.producer.disconnect();
  }

  async publishPriceEvents(events: PriceEventMessage[]): Promise<void> {
    if (events.length === 0) return;
    await this.producer.send({
      topic: KAFKA_TOPICS.PRICE_EVENTS,
      messages: events.map((event) => ({
        key: `${event.storeId}:${event.productId}`,
        value: JSON.stringify(event),
      })),
    });
  }

  async publishCollectRequest(message: CollectRequestMessage): Promise<void> {
    await this.producer.send({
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
