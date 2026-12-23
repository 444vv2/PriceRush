import { Args, ID, Query, Resolver } from '@nestjs/graphql';
import { PriceHistoryService } from './price-history.service';
import { PricePoint } from './models/price-point.model';
import { PriceHistoryPeriod } from './models/price-history-period.enum';

@Resolver()
export class PriceHistoryResolver {
  constructor(private readonly priceHistoryService: PriceHistoryService) {}

  @Query(() => [PricePoint])
  priceHistory(
    @Args('productId', { type: () => ID }) productId: string,
    @Args('period', { type: () => PriceHistoryPeriod })
    period: PriceHistoryPeriod,
  ) {
    return this.priceHistoryService.getPriceHistory(productId, period);
  }
}
