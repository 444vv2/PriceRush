import { Inject, Injectable } from '@nestjs/common';
import { and, eq } from 'drizzle-orm';
import type { NodePgDatabase } from 'drizzle-orm/node-postgres';
import { DRIZZLE } from '../db/drizzle.module';
import * as schema from '@pricerush/shared-types';
import { favorites } from '@pricerush/shared-types';

@Injectable()
export class FavoritesService {
  constructor(
    @Inject(DRIZZLE) private readonly db: NodePgDatabase<typeof schema>,
  ) {}

  async getFavoriteProductIds(userId: string): Promise<string[]> {
    const rows = await this.db
      .select({ productId: favorites.productId })
      .from(favorites)
      .where(eq(favorites.userId, userId));

    return rows.map((row) => row.productId);
  }

  async isFavorited(userId: string, productId: string): Promise<boolean> {
    const [row] = await this.db
      .select()
      .from(favorites)
      .where(
        and(eq(favorites.userId, userId), eq(favorites.productId, productId)),
      );

    return Boolean(row);
  }

  async addFavorite(userId: string, productId: string): Promise<boolean> {
    const alreadyFavorited = await this.isFavorited(userId, productId);
    if (alreadyFavorited) return true;

    await this.db.insert(favorites).values({ userId, productId });
    return true;
  }

  async removeFavorite(userId: string, productId: string): Promise<boolean> {
    await this.db
      .delete(favorites)
      .where(
        and(eq(favorites.userId, userId), eq(favorites.productId, productId)),
      );
    return true;
  }
}
