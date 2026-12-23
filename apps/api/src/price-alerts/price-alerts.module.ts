import { Module } from '@nestjs/common';
import { ProductsModule } from '../products/products.module';
import { PriceAlertsResolver } from './price-alerts.resolver';
import { PriceAlertsService } from './price-alerts.service';

@Module({
  imports: [ProductsModule],
  providers: [PriceAlertsResolver, PriceAlertsService],
})
export class PriceAlertsModule {}
