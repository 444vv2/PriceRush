import { Parent, ResolveField, Resolver } from '@nestjs/graphql';
import { CartItem } from './models/cart-item.model';
import { Product } from '../products/models/product.model';
import { ProductsService } from '../products/products.service';

@Resolver(() => CartItem)
export class CartItemFieldsResolver {
  constructor(private readonly productsService: ProductsService) {}

  @ResolveField(() => Product)
  async product(@Parent() cartItem: CartItem) {
    return this.productsService.findOne(cartItem.productId);
  }
}
