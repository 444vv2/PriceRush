import { Injectable, Logger } from '@nestjs/common';
import type { CollectRequestMessage } from '@pricerush/shared-types';
import { RetailerCollector } from '../retailers/retailer-collector.interface';
import { BlyzenkoFetcher } from './request_consumer/blyzenko.fetcher';
import { BlyzenkoParser } from './request_consumer/blyzenko.parser';
import { toRawPriceMessage } from './request_consumer/blyzenko-row-mapper';
import { KafkaProducerService } from '../kafka/kafka-producer.service';

@Injectable()
export class BlyzenkoService implements RetailerCollector {
  readonly retailerId = 'blyzenko';
  private readonly logger = new Logger(BlyzenkoService.name);

  constructor(
    private readonly fetcher: BlyzenkoFetcher,
    private readonly parser: BlyzenkoParser,
    private readonly producer: KafkaProducerService,
  ) {}

  async collect(request: CollectRequestMessage): Promise<void> {
    this.logger.log('Starting Blyzenko collection...');

    const page = await this.fetcher.fetchPromotions();
    const products = this.parser.parse(page);
    this.logger.log(`Collected ${products.length} products from Blyzenko`);

    const messages = products.map((product) =>
      toRawPriceMessage(product, request.storeChain),
    );
    await this.producer.publishRawPrices(messages);

    this.logger.log('Blyzenko collection finished');
  }
}
