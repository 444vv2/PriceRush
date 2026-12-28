import {
  Args,
  ID,
  Int,
  Parent,
  Query,
  ResolveField,
  Resolver,
  Subscription,
} from '@nestjs/graphql';
import { BadRequestException, Inject } from '@nestjs/common';
import { PubSub } from 'graphql-subscriptions';
import { Price } from './models/price.model';
import { DiscountPage } from './models/discount-page.model';
import { StoreDiscountsFilter } from './models/store-discounts-filter.input';
import { PromoDay } from './models/promo-day.model';
import { StoreFacets } from './models/store-facets.model';
import { Store } from '../stores/models/store.model';
import { Product } from '../products/models/product.model';
import { PricesService } from './prices.service';
import { StoresService } from '../stores/stores.service';
import { ProductsService } from '../products/products.service';
import { PUB_SUB } from '../redis/redis.constants';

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
    @Inject(PUB_SUB) private readonly pubSub: PubSub,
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
    @Args('filter', { type: () => StoreDiscountsFilter, nullable: true })
    filter?: StoreDiscountsFilter | null,
  ) {
    return this.pricesService.findDiscountsByStore(storeId, page, limit, filter ?? undefined);
  }

  @Query(() => StoreFacets, { name: 'storeFacets' })
  storeFacets(@Args('storeId', { type: () => ID }) storeId: string) {
    return this.pricesService.findStoreFacets(storeId);
  }

  @Query(() => [PromoDay], { name: 'promoCalendar' })
  promoCalendar() {
    return this.pricesService.findPromoCalendar();
  }

  @Query(() => DiscountPage, { name: 'promosEndingOn' })
  promosEndingOn(
    @Args('date', { description: 'YYYY-MM-DD' }) date: string,
    @Args('storeIds', { type: () => [ID], nullable: true, description: 'All stores when omitted' })
    storeIds: string[] | null,
    @Args('page', { type: () => Int, defaultValue: 1 }) page: number,
    @Args('limit', { type: () => Int, defaultValue: 20 }) limit: number,
  ) {
    // Postgres would answer a malformed date with an internal error.
    const parsed = new Date(date);
    if (Number.isNaN(parsed.getTime()) || parsed.toISOString().slice(0, 10) !== date) {
      throw new BadRequestException('date must be YYYY-MM-DD');
    }
    return this.pricesService.findPromosEndingOn(date, storeIds ?? undefined, page, limit);
  }

  @ResolveField(() => Store)
  store(@Parent() price: PriceRow) {
    return price.store ?? this.storesService.findOne(price.storeId);
  }

  @ResolveField(() => Product)
  product(@Parent() price: PriceRow) {
    return price.product ?? this.productsService.findOne(price.productId);
  }

  @Subscription(() => Price, {
    name: 'priceUpdated',
    filter: (payload, variables) =>
      payload.priceUpdated.productId === variables.productId,
    resolve: (payload) => ({
      ...payload.priceUpdated,
      collectedAt: new Date(payload.priceUpdated.collectedAt),
    }),
  })
  priceUpdated(@Args('productId', { type: () => ID }) _productId: string) {
    return this.pubSub.asyncIterableIterator('priceUpdated');
  }

  @Subscription(() => Price, {
    name: 'storeDiscountAdded',
    filter: (payload, variables) =>
      payload.storeDiscountAdded.storeId === variables.storeId,
    resolve: (payload) => ({
      ...payload.storeDiscountAdded,
      collectedAt: new Date(payload.storeDiscountAdded.collectedAt),
    }),
  })
  storeDiscountAdded(@Args('storeId', { type: () => ID }) _storeId: string) {
    return this.pubSub.asyncIterableIterator('storeDiscountAdded');
  }
}
