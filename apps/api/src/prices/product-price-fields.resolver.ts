import { Parent, ResolveField, Resolver } from '@nestjs/graphql';
import { Product } from '../products/models/product.model';
import { Price } from './models/price.model';
import { PricesService } from './prices.service';

@Resolver(() => Product)
export class ProductPriceFieldsResolver {
  constructor(private readonly pricesService: PricesService) {}

  @ResolveField(() => [Price])
  prices(@Parent() product: Product) {
    return this.pricesService.findByProduct(product.id);
  }

  @ResolveField(() => Price, { nullable: true })
  lowestPrice(@Parent() product: Product) {
    return this.pricesService.findLowestPrice(product.id);
  }
}
