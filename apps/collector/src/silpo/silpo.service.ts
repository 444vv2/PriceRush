import { Injectable, Logger } from '@nestjs/common';
import type { CollectRequestMessage } from '@pricerush/shared-types';
import { RetailerCollector } from '../retailers/retailer-collector.interface';
import { SilpoFetcher } from './request_consumer/silpo.fetcher';
import { cheapestPerName, toRawPriceMessage } from './request_consumer/silpo-row-mapper';
import { KafkaProducerService } from '../kafka/kafka-producer.service';

@Injectable()
export class SilpoService implements RetailerCollector {
  readonly retailerId = 'silpo';
  private readonly logger = new Logger(SilpoService.name);

  constructor(
    private readonly fetcher: SilpoFetcher,
    private readonly producer: KafkaProducerService,
  ) {}

  async collect(request: CollectRequestMessage): Promise<void> {
    this.logger.log('Starting Silpo collection...');

    const products = await this.fetcher.fetchAll();
    this.logger.log(`Collected ${products.length} products from Silpo`);

    const messages = cheapestPerName(
      products.map((product) => toRawPriceMessage(product, request.storeChain)),
    );
    await this.producer.publishRawPrices(messages);

    this.logger.log('Silpo collection finished');
  }
}
