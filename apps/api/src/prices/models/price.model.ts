import { ObjectType, Field, ID } from '@nestjs/graphql';
import { Store } from '../../stores/models/store.model';
import { Product } from '../../products/models/product.model';
import { GraphQLDecimal } from '../../common/scalars/decimal.scalar';

@ObjectType()
export class Price {
  @Field(() => ID)
  id: string;

  @Field(() => Store)
  store: Store;

  @Field(() => Product)
  product: Product;

  @Field(() => GraphQLDecimal)
  price: string;

  @Field(() => GraphQLDecimal, { nullable: true })
  oldPrice?: string;

  @Field(() => GraphQLDecimal, { nullable: true })
  discountPercent?: string;

  @Field()
  isPromo: boolean;

  @Field()
  cardRestricted: boolean;

  @Field()
  collectedAt: Date;

  // String, not Date: a calendar day must not shift with the server's time zone.
  @Field(() => String, {
    nullable: true,
    description: 'Last day of the promo price (YYYY-MM-DD), when known',
  })
  validUntil?: string | null;
}
