import { Module } from '@nestjs/common';
import { CartResolver } from './cart.resolver';
import { CartService } from './cart.service';
import { CartItemFieldsResolver } from './cart-item-fields.resolver';
import { ProductsModule } from '../products/products.module';

@Module({
  imports: [ProductsModule],
  providers: [CartResolver, CartService, CartItemFieldsResolver],
})
export class CartModule {}
