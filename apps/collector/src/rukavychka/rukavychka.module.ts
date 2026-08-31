import { Module } from '@nestjs/common';
import { KafkaModule } from '../kafka/kafka.module';
import { RukavychkaService } from './rukavychka.service';
import { RukavychkaFetcher } from './request_consumer/rukavychka.fetcher';
import { RukavychkaParser } from './request_consumer/rukavychka.parser';

@Module({
  imports: [KafkaModule],
  providers: [RukavychkaService, RukavychkaFetcher, RukavychkaParser],
  exports: [RukavychkaService],
})
export class RukavychkaModule {}
