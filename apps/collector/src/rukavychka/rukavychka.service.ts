import { Injectable, Logger } from '@nestjs/common';
import type { CollectRequestMessage } from '@pricerush/shared-types';
import { RetailerCollector } from '../retailers/retailer-collector.interface';
import { RukavychkaFetcher } from './request_consumer/rukavychka.fetcher';
import { toRawPriceMessage } from './request_consumer/rukavychka-row-mapper';
import { KafkaProducerService } from '../kafka/kafka-producer.service';

@Injectable()
export class RukavychkaService implements RetailerCollector {
  readonly retailerId = 'rukavychka';
  private readonly logger = new Logger(RukavychkaService.name);

  constructor(
    private readonly fetcher: RukavychkaFetcher,
    private readonly producer: KafkaProducerService,
  ) {}

  async collect(request: CollectRequestMessage): Promise<void> {
    this.logger.log('Starting Rukavychka collection...');

    const products = await this.fetcher.fetchAll();
    this.logger.log(`Collected ${products.length} products from Rukavychka`);

    const messages = products.map((product) =>
      toRawPriceMessage(product, request.storeChain),
    );
    await this.producer.publishRawPrices(messages);

    this.logger.log('Rukavychka collection finished');
  }
}
