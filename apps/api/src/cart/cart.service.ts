import {
  BadRequestException,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { and, eq } from 'drizzle-orm';
import type { NodePgDatabase } from 'drizzle-orm/node-postgres';
import { DRIZZLE } from '../db/drizzle.module';
import * as schema from '@pricerush/shared-types';
import { cartItems } from '@pricerush/shared-types';

function assertPositive(quantity: number) {
  if (quantity < 1) {
    throw new BadRequestException('Quantity must be at least 1');
  }
}

@Injectable()
export class CartService {
  constructor(
    @Inject(DRIZZLE) private readonly db: NodePgDatabase<typeof schema>,
  ) {}

  async getCartItems(userId: string) {
    return this.db.select().from(cartItems).where(eq(cartItems.userId, userId));
  }

  async addItem(userId: string, productId: string, quantity: number) {
    assertPositive(quantity);

    const [existing] = await this.db
      .select()
      .from(cartItems)
      .where(
        and(eq(cartItems.userId, userId), eq(cartItems.productId, productId)),
      );

    if (existing) {
      const [updated] = await this.db
        .update(cartItems)
        .set({ quantity: existing.quantity + quantity, updatedAt: new Date() })
        .where(eq(cartItems.id, existing.id))
        .returning();
      return updated;
    }

    const [created] = await this.db
      .insert(cartItems)
      .values({ userId, productId, quantity })
      .returning();
    return created;
  }

  async updateQuantity(userId: string, cartItemId: string, quantity: number) {
    assertPositive(quantity);

    const [updated] = await this.db
      .update(cartItems)
      .set({ quantity, updatedAt: new Date() })
      .where(and(eq(cartItems.id, cartItemId), eq(cartItems.userId, userId)))
      .returning();

    if (!updated) {
      throw new NotFoundException('Cart item not found');
    }
    return updated;
  }

  async replaceProduct(userId: string, cartItemId: string, productId: string) {
    const [updated] = await this.db
      .update(cartItems)
      .set({ productId, updatedAt: new Date() })
      .where(and(eq(cartItems.id, cartItemId), eq(cartItems.userId, userId)))
      .returning();

    if (!updated) {
      throw new NotFoundException('Cart item not found');
    }
    return updated;
  }

  async removeItem(userId: string, cartItemId: string) {
    const result = await this.db
      .delete(cartItems)
      .where(and(eq(cartItems.id, cartItemId), eq(cartItems.userId, userId)))
      .returning();

    return result.length > 0;
  }
}
