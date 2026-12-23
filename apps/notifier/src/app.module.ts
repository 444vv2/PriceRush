import { Module, OnModuleInit, Logger } from '@nestjs/common';
import { db } from './db';
import { TelegramBotService } from './telegram/telegram-bot.service';
import {
  TelegramLinkService,
  DRIZZLE_DB,
} from './telegram/telegram-link.service';
import { NotificationMessageBuilder } from './notifications/notification-message.builder';
import { ProductNotificationService } from './product-notificate';
import { PriceEventsConsumer } from './kafka/price-events.consumer';

@Module({
  imports: [],
  controllers: [],
  providers: [
    {
      provide: DRIZZLE_DB,
      useValue: db,
    },
    TelegramBotService,
    TelegramLinkService,
    NotificationMessageBuilder,
    ProductNotificationService,
    PriceEventsConsumer,
  ],
  exports: [
    TelegramBotService,
    TelegramLinkService,
    NotificationMessageBuilder,
    ProductNotificationService,
  ],
})
export class AppModule implements OnModuleInit {
  private readonly logger = new Logger(AppModule.name);

  constructor(
    private readonly botService: TelegramBotService,
    private readonly linkService: TelegramLinkService,
  ) {}

  onModuleInit(): void {
    const bot = this.botService.getBotInstance();
    if (!bot) {
      this.logger.log(
        'Bot instance not active, skipping command registration.',
      );
      return;
    }

    this.logger.log('Registering /start command listener on Telegram bot...');
    bot.command('start', async (ctx) => {
      const rawToken = typeof ctx.match === 'string' ? ctx.match.trim() : '';
      const chatId = ctx.chat?.id;
      if (!chatId) return;

      const result = await this.linkService.handleStartCommand(
        chatId,
        rawToken,
      );
      try {
        await ctx.reply(result.message, { parse_mode: 'HTML' });
      } catch (err) {
        this.logger.error(`Error replying to /start for chat ${chatId}:`, err);
      }
    });
  }
}
