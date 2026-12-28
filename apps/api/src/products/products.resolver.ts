import { Args, ID, Int, Query, Resolver } from '@nestjs/graphql';
import { Product } from './models/product.model';
import { ProductsService } from './products.service';
 
@Resolver(() => Product)
export class ProductsResolver {
  constructor(private readonly productsService: ProductsService) {}
 
  @Query(() => [Product], { name: 'searchProducts' })
  searchProducts(
    @Args('query') query: string,
    @Args('limit', { type: () => Int, defaultValue: 20 }) limit: number,
  ) {
    return this.productsService.search(query, limit);
  }

  @Query(() => Product, { name: 'product', nullable: true })
  product(@Args('id', { type: () => ID }) id: string) {
    return this.productsService.findOne(id);
  }
}
 