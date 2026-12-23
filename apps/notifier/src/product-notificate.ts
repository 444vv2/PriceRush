import { Inject, Injectable, Logger } from '@nestjs/common';
import { eq, and, isNotNull } from 'drizzle-orm';
import type { NodePgDatabase } from 'drizzle-orm/node-postgres';
import { users, favorites, products, stores } from '@pricerush/shared-types';
import * as schema from '@pricerush/shared-types';
import { db as defaultDb } from './db';
import { TelegramBotService } from './telegram/telegram-bot.service';
import {
  NotificationMessageBuilder,
  DiscountMessageData,
} from './notifications/notification-message.builder';
import { DRIZZLE_DB } from './telegram/telegram-link.service';

export interface ProductDiscountNotificationInput {
  productId: string;
  storeId?: string;
  storeName?: string;
  productName?: string;
  imageUrl?: string | null;
  newPrice: string | number;
  oldPrice?: string | number | null;
  discountPercent?: string | number | null;
  detectedAt?: string | Date;
  validUntil?: string | Date | null;
  sourceUrl?: string | null;
}

export interface NotificationDispatchResult {
  productId: string;
  totalRecipients: number;
  successful: number;
  failed: number;
  recipientChatIds: string[];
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

  async notifyFavoriteDiscount(
    input: ProductDiscountNotificationInput,
  ): Promise<NotificationDispatchResult> {
    let productName = input.productName;
    let imageUrl = input.imageUrl;

    if (!productName) {
      const [productRecord] = await this.db
        .select({
          canonicalName: products.canonicalName,
          imageUrl: products.imageUrl,
        })
        .from(products)
        .where(eq(products.id, input.productId))
        .limit(1);

      if (productRecord) {
        productName = productRecord.canonicalName;
        if (imageUrl === undefined) {
          imageUrl = productRecord.imageUrl;
        }
      } else {
        productName = 'Товар';
      }
    }

    let storeName = input.storeName;
    if (!storeName && input.storeId) {
      const [storeRecord] = await this.db
        .select({
          name: stores.name,
          chain: stores.chain,
        })
        .from(stores)
        .where(eq(stores.id, input.storeId))
        .limit(1);

      storeName = storeRecord?.name ?? storeRecord?.chain ?? 'Супермаркет';
    } else if (!storeName) {
      storeName = 'Супермаркет';
    }

    const interestedUsers = await this.db
      .select({
        userId: users.id,
        telegramChatId: users.telegramChatId,
      })
      .from(favorites)
      .innerJoin(users, eq(favorites.userId, users.id))
      .where(
        and(
          eq(favorites.productId, input.productId),
          isNotNull(users.telegramChatId),
        ),
      );

    if (interestedUsers.length === 0) {
      this.logger.log(
        `No Telegram-linked subscribers found for product ${input.productId}`,
      );
      return {
        productId: input.productId,
        totalRecipients: 0,
        successful: 0,
        failed: 0,
        recipientChatIds: [],
      };
    }

    const discountData: DiscountMessageData = {
      productName,
      storeName,
      newPrice: input.newPrice,
      oldPrice: input.oldPrice,
      discountPercent: input.discountPercent,
      detectedAt: input.detectedAt,
      validUntil: input.validUntil,
      sourceUrl: input.sourceUrl,
    };

    const messageHtml = this.messageBuilder.buildDiscount(discountData);

    let successful = 0;
    let failed = 0;
    const recipientChatIds: string[] = [];

    for (const user of interestedUsers) {
      const chatId = user.telegramChatId;
      if (!chatId) continue;

      recipientChatIds.push(chatId);
      let sent = false;

      if (imageUrl) {
        sent = await this.botService.sendPhoto(chatId, imageUrl, messageHtml, {
          parse_mode: 'HTML',
        });
      }

      if (!sent) {
        sent = await this.botService.sendMessage(chatId, messageHtml, {
          parse_mode: 'HTML',
        });
      }

      if (sent) {
        successful++;
      } else {
        failed++;
      }
    }

    this.logger.log(
      `Notified subscribers for product ${input.productId}: ${successful} succeeded, ${failed} failed out of ${recipientChatIds.length}`,
    );

    return {
      productId: input.productId,
      totalRecipients: recipientChatIds.length,
      successful,
      failed,
      recipientChatIds,
    };
  }

  async sendDirectNotification(
    chatId: string | number,
    data: DiscountMessageData,
    imageUrl?: string | null,
  ): Promise<boolean> {
    const messageHtml = this.messageBuilder.buildDiscount(data);

    if (imageUrl) {
      const sent = await this.botService.sendPhoto(
        chatId,
        imageUrl,
        messageHtml,
        {
          parse_mode: 'HTML',
        },
      );
      if (sent) return true;
    }

    return this.botService.sendMessage(chatId, messageHtml, {
      parse_mode: 'HTML',
    });
  }
}
