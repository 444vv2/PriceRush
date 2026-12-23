import { Inject, Injectable, Logger } from '@nestjs/common';
import * as crypto from 'crypto';
import { and, eq, isNull } from 'drizzle-orm';
import type { NodePgDatabase } from 'drizzle-orm/node-postgres';
import { users, telegramLinkTokens } from '@pricerush/shared-types';
import * as schema from '@pricerush/shared-types';
import { db as defaultDb } from '../db';
import process from 'process';

export const DRIZZLE_DB = 'DRIZZLE_DB';

/**
 * Only this hash is stored, so a copy of the database cannot be used to
 * redeem a link. Must match the hashing in apps/api auth.service.
 */
export const hashLinkToken = (token: string) =>
  crypto.createHash('sha256').update(token).digest('hex');

export interface TelegramLinkResult {
  success: boolean;
  message: string;
  userId?: string;
}

export interface GeneratedDeepLink {
  token: string;
  link: string;
  expiresAt: Date;
}

@Injectable()
export class TelegramLinkService {
  private readonly logger = new Logger(TelegramLinkService.name);
  private readonly tokenTtlMs = 15 * 60 * 1000;

  constructor(
    @Inject(DRIZZLE_DB)
    private readonly db: NodePgDatabase<typeof schema> = defaultDb,
  ) {}

  get botUsername(): string {
    // || not ??: an empty TELEGRAM_BOT_USERNAME= in .env must count as unset.
    return (
      process.env.TELEGRAM_BOT_USERNAME ||
      process.env.TELEGRAM_BOT_NAME ||
      'PriceRushBot'
    );
  }

  async generateLink(userId: string): Promise<GeneratedDeepLink> {
    const token = crypto.randomBytes(16).toString('hex');
    const expiresAt = new Date(Date.now() + this.tokenTtlMs);

    await this.db.insert(telegramLinkTokens).values({
      userId,
      token: hashLinkToken(token),
      expiresAt,
    });

    const link = `https://t.me/${this.botUsername}?start=${token}`;
    this.logger.log(`Generated Telegram link token for user ${userId}`);

    return {
      token,
      link,
      expiresAt,
    };
  }

  async handleStartCommand(
    chatId: string | number,
    rawToken?: string,
  ): Promise<TelegramLinkResult> {
    const stringChatId = String(chatId);
    const token = rawToken ? rawToken.trim() : '';

    if (!token) {
      return {
        success: false,
        message:
          '👋 <b>Привіт від PriceRush!</b>\n\n' +
          'Щоб отримувати персоналізовані сповіщення про знижки на товари з вашого списку обраного, ' +
          'перейдіть у ваш особистий кабінет на сайті та натисніть кнопку <b>"Підключити Telegram"</b>.',
      };
    }

    const [record] = await this.db
      .select()
      .from(telegramLinkTokens)
      .where(eq(telegramLinkTokens.token, hashLinkToken(token)))
      .limit(1);

    if (!record) {
      this.logger.warn(`Invalid Telegram link token from chat ${stringChatId}`);
      return {
        success: false,
        message:
          '❌ <b>Помилка прив\'язки:</b> недійсний токен.\n' +
          'Будь ласка, згенеруйте нове посилання в особистому кабінеті на сайті.',
      };
    }

    if (record.usedAt) return this.alreadyUsed(stringChatId);

    const now = new Date();
    if (new Date(record.expiresAt) < now) {
      this.logger.warn(`Expired link token from chat ${stringChatId}`);
      return {
        success: false,
        message:
          '⏱ <b>Термін дії посилання минув.</b>\n' +
          'Токен дійсний протягом 15 хвилин. Будь ласка, згенеруйте новий у вашому кабінеті.',
      };
    }

    // The token is claimed first, and only while still unused: of two /start
    // messages sent at once, the second one updates no row and is refused.
    const claimed = await this.db.transaction(async (tx) => {
      const [token] = await tx
        .update(telegramLinkTokens)
        .set({ usedAt: now })
        .where(and(eq(telegramLinkTokens.id, record.id), isNull(telegramLinkTokens.usedAt)))
        .returning({ id: telegramLinkTokens.id });
      if (!token) return false;

      await tx
        .update(users)
        .set({ telegramChatId: stringChatId })
        .where(eq(users.id, record.userId));
      return true;
    });
    if (!claimed) return this.alreadyUsed(stringChatId);

    this.logger.log(
      `Successfully linked user ${record.userId} with Telegram chatId ${stringChatId}`,
    );

    return {
      success: true,
      userId: record.userId,
      message:
        '✅ <b>Telegram успішно підключено!</b>\n\n' +
        'Тепер ви будете оперативно отримувати сповіщення, щойно з\'явиться знижка на товари з вашого списку обраного.',
    };
  }

  private alreadyUsed(chatId: string): TelegramLinkResult {
    this.logger.warn(`Already redeemed link token from chat ${chatId}`);
    return {
      success: false,
      message:
        '⚠️ <b>Цей токен уже був використаний.</b>\n' +
        'Якщо ви хочете повторно прив\'язати акаунт, згенеруйте нове посилання в кабінеті.',
    };
  }
}
