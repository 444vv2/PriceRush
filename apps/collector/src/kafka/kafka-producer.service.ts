import { Injectable, Logger, OnModuleDestroy } from '@nestjs/common';
import { Kafka, Producer } from 'kafkajs';
import { KAFKA_TOPICS } from '@pricerush/shared-types';
import type { RawPriceMessage } from '@pricerush/shared-types';

@Injectable()
export class KafkaProducerService implements OnModuleDestroy {
  private readonly logger = new Logger(KafkaProducerService.name);
  private readonly producer: Producer;
  private connected = false;

  constructor() {
    const kafka = new Kafka({
      clientId: 'pricerush-collector',
      brokers: [process.env.KAFKA_BROKERS ?? 'localhost:9092'],
    });
    this.producer = kafka.producer();
  }

  private async ensureConnected(): Promise<void> {
    if (!this.connected) {
      await this.producer.connect();
      this.connected = true;
    }
  }

  async publishRawPrices(messages: RawPriceMessage[]): Promise<void> {
    await this.ensureConnected();

    await this.producer.send({
      topic: KAFKA_TOPICS.RAW_PRICES,
      messages: messages.map((msg) => ({
        key: `${msg.storeChain}:${msg.barcode ?? msg.rawName}`,
        value: JSON.stringify(msg),
      })),
    });

    this.logger.log(`Published ${messages.length} messages to raw-prices`);
  }

  async onModuleDestroy(): Promise<void> {
    if (this.connected) {
      await this.producer.disconnect();
      this.connected = false;
    }
  }
}
