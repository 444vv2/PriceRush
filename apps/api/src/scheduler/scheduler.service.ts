import { Inject, Injectable, Logger } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { inArray } from 'drizzle-orm';
import type { NodePgDatabase } from 'drizzle-orm/node-postgres';
import { stores } from '@pricerush/shared-types';
import * as schema from '@pricerush/shared-types';
import { DRIZZLE } from '../db/drizzle.module';
import { KafkaProducerService } from '../kafka/producer';

const IMPLEMENTED_RETAILERS = ['zakaz'];

@Injectable()
export class SchedulerService {
  private readonly logger = new Logger(SchedulerService.name);

  constructor(
    @Inject(DRIZZLE) private readonly db: NodePgDatabase<typeof schema>,
    private readonly kafkaProducer: KafkaProducerService,
  ) {}

  @Cron(CronExpression.EVERY_12_HOURS)
  async scheduleCollectRequests(): Promise<void> {
    const targets = await this.db
      .select({
        chain: stores.chain,
        externalStoreId: stores.externalStoreId,
        retailerId: stores.retailerId,
      })
      .from(stores)
      .where(inArray(stores.retailerId, IMPLEMENTED_RETAILERS));

    this.logger.log(`Публікую collect-request для ${targets.length} магазинів`);

    for (const target of targets) {
      await this.kafkaProducer.publishCollectRequest({
        retailerId: target.retailerId,
        storeChain: target.chain,
        storeExternalId: target.externalStoreId,
      });
    }
  }
}
