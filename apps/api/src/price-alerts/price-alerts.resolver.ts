import { UseGuards } from '@nestjs/common';
import { Args, ID, Mutation, Query, Resolver } from '@nestjs/graphql';
import { CurrentUser } from '../common/current-user.decorator';
import { GqlAuthGuard } from '../common/gql-auth.guard';
import { GraphQLDecimal } from '../common/scalars/decimal.scalar';
import { PriceAlert } from './models/price-alert.model';
import { PriceAlertsService } from './price-alerts.service';

@Resolver()
@UseGuards(GqlAuthGuard)
export class PriceAlertsResolver {
  constructor(private readonly priceAlertsService: PriceAlertsService) {}

  @Query(() => [PriceAlert])
  myAlerts(@CurrentUser() user: { userId: string }) {
    return this.priceAlertsService.findByUser(user.userId);
  }

  @Mutation(() => PriceAlert, {
    description: 'Creates the alert, or replaces the one set for this product',
  })
  createPriceAlert(
    @CurrentUser() user: { userId: string },
    @Args('productId', { type: () => ID }) productId: string,
    @Args('targetPrice', { type: () => GraphQLDecimal, nullable: true })
    targetPrice?: string | null,
    @Args('notifyOnAnyDrop', {
      type: () => Boolean,
      nullable: true,
      description: 'Defaults to true only when there is no targetPrice',
    })
    notifyOnAnyDrop?: boolean | null,
  ) {
    return this.priceAlertsService.save(
      user.userId,
      productId,
      targetPrice ?? null,
      notifyOnAnyDrop ?? targetPrice == null,
    );
  }

  @Mutation(() => Boolean)
  deletePriceAlert(
    @CurrentUser() user: { userId: string },
    @Args('id', { type: () => ID }) id: string,
  ) {
    return this.priceAlertsService.remove(user.userId, id);
  }
}
