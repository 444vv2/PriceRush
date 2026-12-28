import {
  BadRequestException,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { and, eq, sql } from 'drizzle-orm';
import type { NodePgDatabase } from 'drizzle-orm/node-postgres';
import { DRIZZLE } from '../db/drizzle.module';
import * as schema from '@pricerush/shared-types';
import { cartItems, users } from '@pricerush/shared-types';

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
    return this.db
      .select()
      .from(cartItems)
      .where(eq(cartItems.userId, userId))
      .orderBy(cartItems.createdAt, cartItems.id);
  }

  async addItem(userId: string, productId: string, quantity: number) {
    assertPositive(quantity);

    const [item] = await this.db
      .insert(cartItems)
      .values({ userId, productId, quantity })
      .onConflictDoUpdate({
        target: [cartItems.userId, cartItems.productId],
        set: {
          quantity: sql`${cartItems.quantity} + ${quantity}`,
          updatedAt: new Date(),
        },
      })
      .returning();
    return item;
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

  /** The cart holds one line per product, so a repeated one joins its line. */
  async replaceProduct(userId: string, cartItemId: string, productId: string) {
    return this.db.transaction(async (tx) => {
      // Two tabs replacing at once would lock each other's lines in turn (deadlock)
      // or both insert the same product, so changes of one cart take turns. A plain
      // "update" lock would also stop addItem at its check that the user exists.
      await tx.select({ id: users.id }).from(users).where(eq(users.id, userId)).for('no key update');

      const [item] = await tx
        .select()
        .from(cartItems)
        .where(and(eq(cartItems.id, cartItemId), eq(cartItems.userId, userId)))
        .for('update');

      if (!item) {
        throw new NotFoundException('Cart item not found');
      }
      if (item.productId === productId) return item;

      const [joined] = await tx
        .update(cartItems)
        .set({
          quantity: sql`${cartItems.quantity} + ${item.quantity}`,
          updatedAt: new Date(),
        })
        .where(
          and(eq(cartItems.userId, userId), eq(cartItems.productId, productId)),
        )
        .returning();
      if (joined) {
        await tx.delete(cartItems).where(eq(cartItems.id, item.id));
        return joined;
      }

      const [replaced] = await tx
        .update(cartItems)
        .set({ productId, updatedAt: new Date() })
        .where(eq(cartItems.id, item.id))
        .returning();
      return replaced;
    });
  }

  async removeItem(userId: string, cartItemId: string) {
    const result = await this.db
      .delete(cartItems)
      .where(and(eq(cartItems.id, cartItemId), eq(cartItems.userId, userId)))
      .returning();

    return result.length > 0;
  }
}
