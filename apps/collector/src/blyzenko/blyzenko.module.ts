import { Module } from '@nestjs/common';
import { KafkaModule } from '../kafka/kafka.module';
import { BlyzenkoService } from './blyzenko.service';
import { BlyzenkoFetcher } from './request_consumer/blyzenko.fetcher';
import { BlyzenkoParser } from './request_consumer/blyzenko.parser';

@Module({
  imports: [KafkaModule],
  providers: [BlyzenkoService, BlyzenkoFetcher, BlyzenkoParser],
  exports: [BlyzenkoService],
})
export class BlyzenkoModule {}
