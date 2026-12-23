import { Field, Float, InputType, Int, registerEnumType } from '@nestjs/graphql';

export enum StoreDiscountSort {
  DISCOUNT = 'DISCOUNT',
  PRICE_ASC = 'PRICE_ASC',
  PRICE_DESC = 'PRICE_DESC',
  NAME = 'NAME',
}

registerEnumType(StoreDiscountSort, { name: 'StoreDiscountSort' });

@InputType()
export class StoreDiscountsFilter {
  @Field({ nullable: true, description: 'Words that must all occur in the product name' })
  search?: string;

  @Field(() => [String], { nullable: true, description: 'PRODUCT_TYPES values' })
  types?: string[];

  @Field(() => [String], { nullable: true })
  brands?: string[];

  @Field(() => Float, { nullable: true })
  minPrice?: number;

  @Field(() => Float, { nullable: true })
  maxPrice?: number;

  @Field(() => Int, { nullable: true, description: 'Minimum discount, percent' })
  minDiscount?: number;

  @Field({ nullable: true, description: 'Promo ends within the next 3 days' })
  endingSoon?: boolean;

  @Field(() => StoreDiscountSort, { nullable: true })
  sort?: StoreDiscountSort;
}
