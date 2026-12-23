import { Field, ID, ObjectType } from '@nestjs/graphql';
import { GraphQLDecimal } from '../../common/scalars/decimal.scalar';
import { Product } from '../../products/models/product.model';

@ObjectType()
export class PriceAlert {
  @Field(() => ID)
  id: string;

  @Field(() => Product)
  product: Product;

  @Field(() => GraphQLDecimal, { nullable: true })
  targetPrice?: string | null;

  @Field()
  notifyOnAnyDrop: boolean;

  @Field()
  createdAt: Date;
}
