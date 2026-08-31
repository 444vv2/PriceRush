import { Injectable, Logger } from '@nestjs/common';
import type { CollectRequestMessage } from '@pricerush/shared-types';
import { RetailerCollector } from '../retailers/retailer-collector.interface';
import { ZakazApiClient } from './request_consumer/zakaz-api.client';
import { toRawPriceMessage } from './request_consumer/zakaz-row-mapper';
import { KafkaProducerService } from '../kafka/kafka-producer.service';

@Injectable()
export class ZakazCollectorService implements RetailerCollector {
  readonly retailerId = 'zakaz';
  private readonly logger = new Logger(ZakazCollectorService.name);

  constructor(
    private readonly apiClient: ZakazApiClient,
    private readonly producer: KafkaProducerService,
  ) {}

  async collect(request: CollectRequestMessage): Promise<void> {
    this.logger.log(`Fetching ${request.storeChain}...`);

    const { results: items } = await this.apiClient.fetchPromotions(
      request.storeChain,
    );
    this.logger.log(`Fetched ${items.length} discounted products`);

    const messages = items.map((item) =>
      toRawPriceMessage(item, request.storeChain),
    );
    await this.producer.publishRawPrices(messages);
  }
}
