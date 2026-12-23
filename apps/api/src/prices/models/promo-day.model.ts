import { Field, ID, Int, ObjectType } from '@nestjs/graphql';

/** How many of a store's current promos end on one day. */
@ObjectType()
export class PromoDay {
  @Field(() => ID)
  storeId: string;

  @Field(() => String, {
    nullable: true,
    description: 'Last day of the promos (YYYY-MM-DD); null when the store does not say',
  })
  date: string | null;

  @Field(() => Int)
  count: number;
}
