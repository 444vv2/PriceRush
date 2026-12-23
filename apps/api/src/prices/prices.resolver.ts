import {
  Args,
  ID,
  Int,
  Parent,
  Query,
  ResolveField,
  Resolver,
} from '@nestjs/graphql';
import { Price } from './models/price.model';
import { DiscountPage } from './models/discount-page.model';
import { Store } from '../stores/models/store.model';
import { Product } from '../products/models/product.model';
import { PricesService } from './prices.service';
import { StoresService } from '../stores/stores.service';
import { ProductsService } from '../products/products.service';

type PriceRow = Price & {
  storeId: string;
  productId: string;
  store?: Store;
  product?: Product;
};

@Resolver(() => Price)
export class PricesResolver {
  constructor(
    private readonly pricesService: PricesService,
    private readonly storesService: StoresService,
    private readonly productsService: ProductsService,
  ) {}

  @Query(() => [Price], { name: 'priceComparison' })
  priceComparison(@Args('productId', { type: () => ID }) productId: string) {
    return this.pricesService.findByProduct(productId);
  }

  @Query(() => DiscountPage, { name: 'storeDiscounts' })
  async storeDiscounts(
    @Args('storeId', { type: () => ID }) storeId: string,
    @Args('page', { type: () => Int, defaultValue: 1 }) page: number,
    @Args('limit', { type: () => Int, defaultValue: 20 }) limit: number,
  ) {
    return this.pricesService.findDiscountsByStore(storeId, page, limit);
  }

  @ResolveField(() => Store)
  store(@Parent() price: PriceRow) {
    return price.store ?? this.storesService.findOne(price.storeId);
  }

  @ResolveField(() => Product)
  product(@Parent() price: PriceRow) {
    return price.product ?? this.productsService.findOne(price.productId);
  }
}
