import { Module } from '@nestjs/common';
import { KafkaModule } from '../kafka/kafka.module';
import { SilpoService } from './silpo.service';
import { SilpoFetcher } from './request_consumer/silpo.fetcher';
import { SilpoParser } from './request_consumer/silpo.parser';

@Module({
  imports: [KafkaModule],
  providers: [SilpoService, SilpoFetcher, SilpoParser],
  exports: [SilpoService],
})
export class SilpoModule {}
