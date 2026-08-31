import {
  Inject,
  Injectable,
  Logger,
  OnApplicationBootstrap,
} from '@nestjs/common';
import { KAFKA_TOPICS } from '@pricerush/shared-types';
import type { CollectRequestMessage } from '@pricerush/shared-types';
import { KafkaConsumerService } from '../kafka/kafka-consumer.service';
import {
  RETAILER_COLLECTORS,
  RetailerCollector,
} from '../retailers/retailer-collector.interface';

function parseCollectRequest(value: Buffer): CollectRequestMessage {
  const request = JSON.parse(
    value.toString(),
  ) as Partial<CollectRequestMessage>;

  if (
    typeof request.retailerId !== 'string' ||
    typeof request.storeChain !== 'string'
  ) {
    throw new Error(
      'Invalid collect request: retailerId and storeChain must be strings',
    );
  }

  return { retailerId: request.retailerId, storeChain: request.storeChain };
}

@Injectable()
export class CollectorDispatcherService implements OnApplicationBootstrap {
  private readonly logger = new Logger(CollectorDispatcherService.name);
  private readonly collectorsByRetailerId = new Map<
    string,
    RetailerCollector
  >();

  constructor(
    @Inject(RETAILER_COLLECTORS) collectors: RetailerCollector[],
    private readonly kafkaConsumer: KafkaConsumerService,
  ) {
    for (const collector of collectors) {
      this.collectorsByRetailerId.set(collector.retailerId, collector);
    }
  }

  async onApplicationBootstrap(): Promise<void> {
    await this.kafkaConsumer.subscribe(KAFKA_TOPICS.COLLECT_REQUESTS, (raw) =>
      this.handleMessage(raw),
    );
    this.logger.log(
      'Collector dispatcher started, waiting for collect-requests...',
    );
  }

  private async handleMessage(raw: Buffer): Promise<void> {
    const request = parseCollectRequest(raw);
    const collector = this.collectorsByRetailerId.get(request.retailerId);

    if (!collector) {
      this.logger.error(
        `No collector registered for retailerId: ${request.retailerId}`,
      );
      return;
    }

    await collector.collect(request);
    this.logger.log(`Collected ${request.retailerId} (${request.storeChain})`);
  }
}
