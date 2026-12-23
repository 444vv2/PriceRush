import { Injectable, Logger, OnModuleDestroy } from '@nestjs/common';
import { Consumer, Kafka } from 'kafkajs';

type MessageHandler = (value: Buffer) => Promise<void>;

@Injectable()
export class KafkaConsumerService implements OnModuleDestroy {
  private readonly logger = new Logger(KafkaConsumerService.name);
  private readonly consumer: Consumer;

  constructor() {
    const kafka = new Kafka({
      clientId: 'pricerush-collector',
      brokers: [process.env.KAFKA_BROKERS ?? 'localhost:9092'],
    });
    this.consumer = kafka.consumer({ groupId: 'collector-group' });
  }

  async subscribe(topic: string, handler: MessageHandler): Promise<void> {
    await this.consumer.connect();
    await this.consumer.subscribe({ topic });

    await this.consumer.run({
      eachMessage: async ({ message }) => {
        if (!message.value) return;
        try {
          await handler(message.value);
        } catch (err) {
          this.logger.error(`Failed to handle message on ${topic}:`, err);
        }
      },
    });
  }

  async onModuleDestroy(): Promise<void> {
    await this.consumer.disconnect();
  }
}
