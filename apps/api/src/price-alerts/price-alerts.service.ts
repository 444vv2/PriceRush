import {
  BadRequestException,
  Inject,
  Injectable,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { and, desc, eq, inArray, ne, or, sql } from 'drizzle-orm';
import type { NodePgDatabase } from 'drizzle-orm/node-postgres';
import * as schema from '@pricerush/shared-types';
import { alertNotifications, priceAlerts, products } from '@pricerush/shared-types';
import { DRIZZLE } from '../db/drizzle.module';
import { KafkaProducerService } from '../kafka/producer';
import { PricesService } from '../prices/prices.service';
import { isCurrentOffer } from '../prices/is-current-offer';
import { productSelect, ProductsService } from '../products/products.service';

const PRICE_FORMAT = /^\d{1,6}(\.\d{1,2})?$/;

@Injectable()
export class PriceAlertsService {
  private readonly logger = new Logger(PriceAlertsService.name);

  constructor(
    @Inject(DRIZZLE) private readonly db: NodePgDatabase<typeof schema>,
    private readonly productsService: ProductsService,
    private readonly pricesService: PricesService,
    private readonly kafkaProducer: KafkaProducerService,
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

    // Another condition: what the old one was told about does not count.
    await this.db.delete(alertNotifications).where(
      inArray(
        alertNotifications.alertId,
        this.db
          .select({ id: priceAlerts.id })
          .from(priceAlerts)
          .where(
            and(
              eq(priceAlerts.productId, productId),
              eq(priceAlerts.userId, userId),
              or(
                sql`${priceAlerts.targetPrice} is distinct from ${targetPrice}::numeric`,
                ne(priceAlerts.notifyOnAnyDrop, notifyOnAnyDrop),
              ),
            ),
          ),
      ),
    );

    const [alert] = await this.db
      .insert(priceAlerts)
      .values({ userId, productId, targetPrice, notifyOnAnyDrop })
      .onConflictDoUpdate({
        target: [priceAlerts.productId, priceAlerts.userId],
        set: { targetPrice, notifyOnAnyDrop },
      })
      .returning();

    // The alert is saved either way, so the user does not wait for Kafka; the
    // next collection repeats these offers.
    void this.publishCurrentOffers(productId, alert.id).catch((err) =>
      this.logger.error(`Could not publish offers of ${productId}:`, err),
    );
    return { ...alert, product };
  }

  /** Lets the notifier tell this user at once about a discount already on. */
  private async publishCurrentOffers(
    productId: string,
    alertId: string,
  ): Promise<void> {
    const offers = await this.pricesService.findByProduct(productId);
    await this.kafkaProducer.publishPriceEvents(
      offers
        .filter((offer) => isCurrentOffer(offer))
        .map((offer) => ({
          productId,
          storeId: offer.storeId,
          price: offer.price,
          oldPrice: offer.oldPrice ?? undefined,
          bulkPrice: offer.bulkPrice ?? undefined,
          bulkMinQuantity: offer.bulkMinQuantity ?? undefined,
          validUntil: offer.validUntil ?? undefined,
          changeType: 'unchanged' as const,
          seenAt: (offer.lastSeenAt ?? offer.collectedAt).toISOString(),
          alertId,
        })),
    );
  }

  async remove(userId: string, id: string): Promise<boolean> {
    const deleted = await this.db
      .delete(priceAlerts)
      .where(and(eq(priceAlerts.id, id), eq(priceAlerts.userId, userId)))
      .returning({ id: priceAlerts.id });
    return deleted.length > 0;
  }
}
