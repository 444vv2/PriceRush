import {
  Injectable,
  Logger,
  OnApplicationBootstrap,
  OnModuleDestroy,
} from '@nestjs/common';
import { Consumer, Kafka } from 'kafkajs';
import { KAFKA_TOPICS } from '@pricerush/shared-types';
import type { PriceEventMessage } from '@pricerush/shared-types';
import process from 'process';
import { ProductNotificationService } from '../product-notificate';

@Injectable()
export class PriceEventsConsumer
  implements OnApplicationBootstrap, OnModuleDestroy
{
  private readonly logger = new Logger(PriceEventsConsumer.name);
  private readonly consumer: Consumer;

  constructor(private readonly notifications: ProductNotificationService) {
    const kafka = new Kafka({
      clientId: 'pricerush-notifier',
      brokers: [process.env.KAFKA_BROKERS ?? 'localhost:9092'],
    });
    this.consumer = kafka.consumer({ groupId: 'notifier-group' });
  }

  async onApplicationBootstrap(): Promise<void> {
    await this.consumer.connect();
    // Never from the beginning: that would send out every old price drop.
    await this.consumer.subscribe({
      topic: KAFKA_TOPICS.PRICE_EVENTS,
      fromBeginning: false,
    });
    await this.consumer.run({
      eachMessage: ({ message }) => this.handle(message.value),
    });
  }

  async onModuleDestroy(): Promise<void> {
    await this.consumer.disconnect();
  }

  /** Database errors propagate, so Kafka redelivers the event. */
  async handle(value: Buffer | null): Promise<void> {
    if (!value) return;

    let event: PriceEventMessage;
    try {
      event = JSON.parse(value.toString()) as PriceEventMessage;
    } catch {
      this.logger.error('Skipping a malformed price event');
      return;
    }

    if (event.changeType !== 'dropped') return;
    await this.notifications.notifyPriceDrop(event);
  }
}
