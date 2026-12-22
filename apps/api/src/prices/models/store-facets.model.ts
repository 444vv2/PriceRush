import { Field, Int, ObjectType } from '@nestjs/graphql';
import { GraphQLDecimal } from '../../common/scalars/decimal.scalar';

@ObjectType()
export class FacetCount {
  @Field()
  value: string;

  @Field(() => Int)
  count: number;
}

/** What the store's current promos contain, for building filter controls. */
@ObjectType()
export class StoreFacets {
  @Field(() => [FacetCount])
  types: FacetCount[];

  @Field(() => [FacetCount])
  brands: FacetCount[];

  @Field(() => GraphQLDecimal, { nullable: true })
  minPrice: string | null;

  @Field(() => GraphQLDecimal, { nullable: true })
  maxPrice: string | null;
}
