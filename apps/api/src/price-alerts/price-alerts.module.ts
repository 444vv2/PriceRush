import { Module } from '@nestjs/common';
import { KafkaModule } from '../kafka/kafka.module';
import { PricesModule } from '../prices/prices.module';
import { ProductsModule } from '../products/products.module';
import { PriceAlertsResolver } from './price-alerts.resolver';
import { PriceAlertsService } from './price-alerts.service';

@Module({
  imports: [ProductsModule, PricesModule, KafkaModule],
  providers: [PriceAlertsResolver, PriceAlertsService],
})
export class PriceAlertsModule {}
