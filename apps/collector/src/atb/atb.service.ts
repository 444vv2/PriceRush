import { Injectable, Logger } from '@nestjs/common';
import type { CollectRequestMessage } from '@pricerush/shared-types';
import { RetailerCollector } from '../retailers/retailer-collector.interface';
import { AtbFetcher } from './request_consumer/atb.fetcher';
import { toRawPriceMessage } from './request_consumer/atb-row-mapper';
import { KafkaProducerService } from '../kafka/kafka-producer.service';

@Injectable()
export class AtbService implements RetailerCollector {
  readonly retailerId = 'atb';
  private readonly logger = new Logger(AtbService.name);

  constructor(
    private readonly fetcher: AtbFetcher,
    private readonly producer: KafkaProducerService,
  ) {}

  async collect(request: CollectRequestMessage): Promise<void> {
    this.logger.log('Starting ATB collection...');

    const products = await this.fetcher.fetchAll();
    this.logger.log(`Collected ${products.length} products from ATB`);

    const messages = products.map((product) =>
      toRawPriceMessage(product, request.storeChain),
    );
    await this.producer.publishRawPrices(messages);

    this.logger.log('ATB collection finished');
  }
}
