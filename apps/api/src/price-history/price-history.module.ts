import { Module } from '@nestjs/common';
import { PriceHistoryResolver } from './price-history.resolver';
import { PriceHistoryService } from './price-history.service';

@Module({
  providers: [PriceHistoryResolver, PriceHistoryService],
})
export class PriceHistoryModule {}
