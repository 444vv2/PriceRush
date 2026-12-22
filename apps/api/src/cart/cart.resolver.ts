import { UseGuards } from '@nestjs/common';
import { Args, ID, Int, Mutation, Query, Resolver } from '@nestjs/graphql';
import { CartService } from './cart.service';
import { CartItem } from './models/cart-item.model';
import { GqlAuthGuard } from '../common/gql-auth.guard';
import { CurrentUser } from '../common/current-user.decorator';

@Resolver(() => CartItem)
@UseGuards(GqlAuthGuard)
export class CartResolver {
  constructor(private readonly cartService: CartService) {}

  @Query(() => [CartItem])
  myCart(@CurrentUser() user: { userId: string }) {
    return this.cartService.getCartItems(user.userId);
  }

  @Mutation(() => CartItem)
  addToCart(
    @CurrentUser() user: { userId: string },
    @Args('productId', { type: () => ID }) productId: string,
    @Args('quantity', { type: () => Int, defaultValue: 1 }) quantity: number,
  ) {
    return this.cartService.addItem(user.userId, productId, quantity);
  }

  @Mutation(() => CartItem)
  updateCartItemQuantity(
    @CurrentUser() user: { userId: string },
    @Args('cartItemId', { type: () => ID }) cartItemId: string,
    @Args('quantity', { type: () => Int }) quantity: number,
  ) {
    return this.cartService.updateQuantity(user.userId, cartItemId, quantity);
  }

  @Mutation(() => CartItem)
  replaceCartItemProduct(
    @CurrentUser() user: { userId: string },
    @Args('cartItemId', { type: () => ID }) cartItemId: string,
    @Args('productId', { type: () => ID }) productId: string,
  ) {
    return this.cartService.replaceProduct(user.userId, cartItemId, productId);
  }

  @Mutation(() => Boolean)
  removeCartItem(
    @CurrentUser() user: { userId: string },
    @Args('cartItemId', { type: () => ID }) cartItemId: string,
  ) {
    return this.cartService.removeItem(user.userId, cartItemId);
  }
}
