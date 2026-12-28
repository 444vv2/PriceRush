import { Inject, Injectable, Logger } from '@nestjs/common';
import { and, eq, gte, isNotNull, or } from 'drizzle-orm';
import type { NodePgDatabase } from 'drizzle-orm/node-postgres';
import {
  alertNotifications,
  users,
  priceAlerts,
  products,
  stores,
} from '@pricerush/shared-types';
import type { PriceEventMessage } from '@pricerush/shared-types';
import * as schema from '@pricerush/shared-types';
import { db as defaultDb } from './db';
import { TelegramBotService } from './telegram/telegram-bot.service';
import { NotificationMessageBuilder } from './notifications/notification-message.builder';
import {
  isDiscounted,
  isNewOffer,
  isOutdated,
  isOver,
} from './notifications/offer-rules';
import { DRIZZLE_DB } from './telegram/telegram-link.service';

export interface NotificationDispatchResult {
  successful: number;
  failed: number;
}

@Injectable()
export class ProductNotificationService {
  private readonly logger = new Logger(ProductNotificationService.name);

  constructor(
    @Inject(DRIZZLE_DB)
    private readonly db: NodePgDatabase<typeof schema> = defaultDb,
    private readonly botService: TelegramBotService,
    private readonly messageBuilder: NotificationMessageBuilder,
  ) {}

  /**
   * Messages everyone whose alert matches the offer: any discount from the
   * regular price, or a price down to the target. One offer is sent once.
   */
  async notifyOffer(
    event: PriceEventMessage,
  ): Promise<NotificationDispatchResult> {
    const result = { successful: 0, failed: 0 };
    // Events wait in Kafka while a service is down, so a promo may be over by
    // now. For a just saved alert the api sends offers it still shows: a promo
    // without an end date stays on the site for 7 days.
    if (isOver(event.validUntil)) return result;
    if (event.alertId) {
      if (!event.validUntil && isOutdated(event.seenAt, new Date(), 7)) return result;
    } else if (isOutdated(event.seenAt)) {
      return result;
    }

    // An offer "from 2 pieces" counts as the promo; the message states the condition.
    const price = event.bulkPrice ?? event.price;
    const regularPrice = event.oldPrice ?? event.price;
    const discounted = isDiscounted(price, regularPrice);
    const alerts = await this.findMatchingAlerts(
      { ...event, price },
      discounted,
    );
    if (alerts.length === 0) return result;

    const now = new Date();
    const recipients = alerts.filter((alert) =>
      isNewOffer(price, alert, now),
    );
    for (const alert of alerts) {
      if (!recipients.includes(alert)) {
        await this.remember(
          alert.alertId,
          event.storeId,
          alert.price ?? price,
          now,
        );
      }
    }
    if (recipients.length === 0) return result;

    const [[product], [store]] = await Promise.all([
      this.db
        .select({ name: products.canonicalName, imageUrl: products.imageUrl })
        .from(products)
        .where(eq(products.id, event.productId)),
      this.db
        .select({ name: stores.name })
        .from(stores)
        .where(eq(stores.id, event.storeId)),
    ]);

    const messageHtml = this.messageBuilder.buildDiscount({
      productName: product?.name ?? 'Товар',
      storeName: store?.name ?? 'Супермаркет',
      newPrice: price,
      oldPrice: discounted ? regularPrice : null,
      bulk: event.bulkMinQuantity
        ? { minQuantity: event.bulkMinQuantity, singlePrice: event.price }
        : null,
      detectedAt: event.seenAt,
      validUntil: event.validUntil,
    });

    // shortcut: one message at a time, add a queue once a product has hundreds of alerts
    for (const { alertId, chatId } of recipients) {
      if (!chatId) continue;
      const sent = await this.send(chatId, messageHtml, product?.imageUrl);
      if (sent) {
        result.successful++;
        await this.remember(alertId, event.storeId, price, now);
      } else {
        // Not remembered, so the next collection tries again.
        result.failed++;
      }
    }

    this.logger.log(
      `Offer on ${event.productId}: ${result.successful} sent, ${result.failed} failed`,
    );
    return result;
  }

  private remember(
    alertId: string,
    storeId: string,
    price: string,
    lastSeenAt: Date,
  ) {
    return this.db
      .insert(alertNotifications)
      .values({ alertId, storeId, price, lastSeenAt })
      .onConflictDoUpdate({
        target: [alertNotifications.alertId, alertNotifications.storeId],
        set: { price, lastSeenAt },
      });
  }

  private findMatchingAlerts(
    { productId, storeId, price, alertId }: PriceEventMessage,
    discounted: boolean,
  ) {
    return this.db
      .select({
        alertId: priceAlerts.id,
        chatId: users.telegramChatId,
        price: alertNotifications.price,
        lastSeenAt: alertNotifications.lastSeenAt,
      })
      .from(priceAlerts)
      .innerJoin(users, eq(priceAlerts.userId, users.id))
      .leftJoin(
        alertNotifications,
        and(
          eq(alertNotifications.alertId, priceAlerts.id),
          eq(alertNotifications.storeId, storeId),
        ),
      )
      .where(
        and(
          eq(priceAlerts.productId, productId),
          alertId ? eq(priceAlerts.id, alertId) : undefined,
          isNotNull(users.telegramChatId),
          or(
            discounted ? eq(priceAlerts.notifyOnAnyDrop, true) : undefined,
            gte(priceAlerts.targetPrice, price),
          ),
        ),
      );
  }

  private async send(
    chatId: string,
    messageHtml: string,
    imageUrl?: string | null,
  ): Promise<boolean> {
    const options = { parse_mode: 'HTML' } as const;
    if (
      imageUrl &&
      (await this.botService.sendPhoto(chatId, imageUrl, messageHtml, options))
    ) {
      return true;
    }
    return this.botService.sendMessage(chatId, messageHtml, options);
  }
}
