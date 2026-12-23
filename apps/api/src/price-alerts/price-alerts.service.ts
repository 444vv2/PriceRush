import {
  BadRequestException,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { and, desc, eq } from 'drizzle-orm';
import type { NodePgDatabase } from 'drizzle-orm/node-postgres';
import * as schema from '@pricerush/shared-types';
import { priceAlerts, products } from '@pricerush/shared-types';
import { DRIZZLE } from '../db/drizzle.module';
import { productSelect, ProductsService } from '../products/products.service';

const PRICE_FORMAT = /^\d{1,6}(\.\d{1,2})?$/;

@Injectable()
export class PriceAlertsService {
  constructor(
    @Inject(DRIZZLE) private readonly db: NodePgDatabase<typeof schema>,
    private readonly productsService: ProductsService,
  ) {}

  findByUser(userId: string) {
    return this.db
      .select({
        id: priceAlerts.id,
        targetPrice: priceAlerts.targetPrice,
        notifyOnAnyDrop: priceAlerts.notifyOnAnyDrop,
        createdAt: priceAlerts.createdAt,
        product: productSelect,
      })
      .from(priceAlerts)
      .innerJoin(products, eq(priceAlerts.productId, products.id))
      .where(eq(priceAlerts.userId, userId))
      .orderBy(desc(priceAlerts.createdAt));
  }

  async save(
    userId: string,
    productId: string,
    targetPrice: string | null,
    notifyOnAnyDrop: boolean,
  ) {
    if (
      targetPrice !== null &&
      !(PRICE_FORMAT.test(targetPrice) && Number(targetPrice) > 0)
    ) {
      throw new BadRequestException('Target price must be a positive amount');
    }
    if (targetPrice === null && !notifyOnAnyDrop) {
      throw new BadRequestException(
        'Set a target price or notify on any price drop',
      );
    }

    const product = await this.productsService.findOne(productId);
    if (!product) throw new NotFoundException('Product not found');

    const [alert] = await this.db
      .insert(priceAlerts)
      .values({ userId, productId, targetPrice, notifyOnAnyDrop })
      .onConflictDoUpdate({
        target: [priceAlerts.productId, priceAlerts.userId],
        set: { targetPrice, notifyOnAnyDrop },
      })
      .returning();
    return { ...alert, product };
  }

  async remove(userId: string, id: string): Promise<boolean> {
    const deleted = await this.db
      .delete(priceAlerts)
      .where(and(eq(priceAlerts.id, id), eq(priceAlerts.userId, userId)))
      .returning({ id: priceAlerts.id });
    return deleted.length > 0;
  }
}
