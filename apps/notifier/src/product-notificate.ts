import { Inject, Injectable, Logger } from '@nestjs/common';
import { and, eq, gte, isNotNull, or } from 'drizzle-orm';
import type { NodePgDatabase } from 'drizzle-orm/node-postgres';
import { users, priceAlerts, products, stores } from '@pricerush/shared-types';
import type { PriceEventMessage } from '@pricerush/shared-types';
import * as schema from '@pricerush/shared-types';
import { db as defaultDb } from './db';
import { TelegramBotService } from './telegram/telegram-bot.service';
import { NotificationMessageBuilder } from './notifications/notification-message.builder';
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

  /** Messages everyone whose alert on this product matches the new price. */
  async notifyPriceDrop(
    event: PriceEventMessage,
  ): Promise<NotificationDispatchResult> {
    const result = { successful: 0, failed: 0 };

    const recipients = await this.findRecipients(event.productId, event.price);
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
      newPrice: event.price,
      oldPrice: event.oldPrice,
      discountPercent: event.discountPercent,
      validUntil: event.validUntil,
    });

    // shortcut: one message at a time, add a queue once a product has hundreds of alerts
    for (const { chatId } of recipients) {
      if (!chatId) continue;
      const sent = await this.send(chatId, messageHtml, product?.imageUrl);
      if (sent) result.successful++;
      else result.failed++;
    }

    this.logger.log(
      `Price drop on ${event.productId}: ${result.successful} sent, ${result.failed} failed`,
    );
    return result;
  }

  private findRecipients(productId: string, price: string) {
    return this.db
      .select({ chatId: users.telegramChatId })
      .from(priceAlerts)
      .innerJoin(users, eq(priceAlerts.userId, users.id))
      .where(
        and(
          eq(priceAlerts.productId, productId),
          isNotNull(users.telegramChatId),
          or(
            eq(priceAlerts.notifyOnAnyDrop, true),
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
