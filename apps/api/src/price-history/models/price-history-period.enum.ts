import { registerEnumType } from '@nestjs/graphql';

export enum PriceHistoryPeriod {
  WEEK = 'WEEK',
  MONTH = 'MONTH',
  YEAR = 'YEAR',
}

registerEnumType(PriceHistoryPeriod, { name: 'PriceHistoryPeriod' });
