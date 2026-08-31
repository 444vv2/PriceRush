import { Module } from '@nestjs/common';
import { KafkaModule } from '../kafka/kafka.module';
import { AtbService } from './atb.service';
import { AtbFetcher } from './request_consumer/atb.fetcher';
import { AtbParser } from './request_consumer/atb.parser';

@Module({
  imports: [KafkaModule],
  providers: [AtbService, AtbFetcher, AtbParser],
  exports: [AtbService],
})
export class AtbModule {}
