import { ObjectType, Field, ID } from '@nestjs/graphql';

@ObjectType()
export class Store {
  @Field(() => ID)
  id: string;

  @Field()
  name: string;

  @Field()
  chain: string;

  @Field()
  city: string;

  @Field({ nullable: true })
  address?: string;
}
