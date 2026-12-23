import { ObjectType, Field, ID } from '@nestjs/graphql';
import { Price } from '../../prices/models/price.model';

@ObjectType()
export class Product {
  @Field(() => ID)
  id: string;

  @Field()
  name: string;

  @Field({ nullable: true })
  brand?: string;

  @Field({ nullable: true })
  category?: string;

  @Field({ description: 'One of PRODUCT_TYPES' })
  type: string;

  @Field({ nullable: true })
  imageUrl?: string;

  @Field({ nullable: true })
  barcode?: string;

  @Field(() => [Price])
  prices: Price[];
 
  @Field(() => Price, { nullable: true })
  lowestPrice?: Price | null;
}
