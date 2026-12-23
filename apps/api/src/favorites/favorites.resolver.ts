import { UseGuards } from '@nestjs/common';
import { Args, ID, Mutation, Query, Resolver } from '@nestjs/graphql';
import { FavoritesService } from './favorites.service';
import { Product } from '../products/models/product.model';
import { ProductsService } from '../products/products.service';
import { GqlAuthGuard } from '../common/gql-auth.guard';
import { CurrentUser } from '../common/current-user.decorator';

@Resolver()
@UseGuards(GqlAuthGuard)
export class FavoritesResolver {
  constructor(
    private readonly favoritesService: FavoritesService,
    private readonly productsService: ProductsService,
  ) {}

  @Query(() => [Product])
  async myFavorites(@CurrentUser() user: { userId: string }) {
    const productIds = await this.favoritesService.getFavoriteProductIds(
      user.userId,
    );
    const products = await Promise.all(
      productIds.map((id) => this.productsService.findOne(id)),
    );
    return products.filter((product): product is NonNullable<typeof product> =>
      Boolean(product),
    );
  }

  @Query(() => Boolean)
  isFavorited(
    @CurrentUser() user: { userId: string },
    @Args('productId', { type: () => ID }) productId: string,
  ) {
    return this.favoritesService.isFavorited(user.userId, productId);
  }

  @Mutation(() => Boolean)
  addFavorite(
    @CurrentUser() user: { userId: string },
    @Args('productId', { type: () => ID }) productId: string,
  ) {
    return this.favoritesService.addFavorite(user.userId, productId);
  }

  @Mutation(() => Boolean)
  removeFavorite(
    @CurrentUser() user: { userId: string },
    @Args('productId', { type: () => ID }) productId: string,
  ) {
    return this.favoritesService.removeFavorite(user.userId, productId);
  }
}
