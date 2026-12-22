import { Injectable, Logger, OnModuleDestroy } from '@nestjs/common';
import { Consumer, Kafka } from 'kafkajs';

const HEARTBEAT_INTERVAL_MS = 5_000;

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
      eachMessage: async ({ message, heartbeat }) => {
        if (!message.value) return;
        // A crawl can run for minutes; without heartbeats the broker evicts
        // the consumer after sessionTimeout and redelivers the same request.
        const keepAlive = setInterval(() => {
          heartbeat().catch((err) =>
            this.logger.warn(`Heartbeat failed: ${err.message}`),
          );
        }, HEARTBEAT_INTERVAL_MS);
        try {
          await handler(message.value);
        } catch (err) {
          this.logger.error(`Failed to handle message on ${topic}:`, err);
        } finally {
          clearInterval(keepAlive);
        }
      },
    });
  }

  async onModuleDestroy(): Promise<void> {
    await this.consumer.disconnect();
  }
}
