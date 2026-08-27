import { ObjectType, Field, Int } from '@nestjs/graphql';
import { Price } from './price.model';

@ObjectType()
export class DiscountPage {
  @Field(() => [Price])
  items: Price[];

  @Field(() => Int)
  total: number;
}
