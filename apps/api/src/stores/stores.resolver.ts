import { Query, Resolver } from '@nestjs/graphql';
import { Store } from './models/store.model';
import { StoresService } from './stores.service';

@Resolver(() => Store)
export class StoresResolver {
  constructor(private readonly storesService: StoresService) {}

  @Query(() => [Store], { name: 'stores' })
  findAll() {
    return this.storesService.findAll();
  }
}
