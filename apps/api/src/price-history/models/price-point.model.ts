import { Field, ObjectType } from '@nestjs/graphql';

@ObjectType()
export class PricePoint {
  @Field(() => String)
  date: string;

  @Field(() => String)
  averagePrice: string;
}
