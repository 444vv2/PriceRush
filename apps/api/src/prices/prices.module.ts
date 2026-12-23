import { Module } from '@nestjs/common';
import { StoresModule } from '../stores/stores.module';
import { ProductsModule } from '../products/products.module';
import { PricesService } from './prices.service';
import { PricesResolver } from './prices.resolver';
import { ProductPriceFieldsResolver } from './product-price-fields.resolver';

@Module({
  imports: [StoresModule, ProductsModule],
  providers: [PricesService, PricesResolver, ProductPriceFieldsResolver],
  exports: [PricesService],
})
export class PricesModule {}
