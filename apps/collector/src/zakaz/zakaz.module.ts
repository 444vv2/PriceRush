import { Module } from '@nestjs/common';
import { KafkaModule } from '../kafka/kafka.module';
import { ZakazApiClient } from './request_consumer/zakaz-api.client';
import { ZakazCollectorService } from './zakaz-collector.service';

@Module({
  imports: [KafkaModule],
  providers: [ZakazApiClient, ZakazCollectorService],
  exports: [ZakazCollectorService],
})
export class ZakazModule {}
