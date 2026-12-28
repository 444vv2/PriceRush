import {
  Injectable,
  Logger,
  OnModuleDestroy,
  OnModuleInit,
} from '@nestjs/common';
import { Bot } from 'node-telegram-bot-api';
import process from 'process';

export interface SendMessageOptions {
  parse_mode?: 'HTML' | 'Markdown' | 'MarkdownV2';
}

export interface SendPhotoOptions {
  parse_mode?: 'HTML' | 'Markdown' | 'MarkdownV2';
}

const RESTART_DELAY_MS = 30_000;

@Injectable()
export class TelegramBotService implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(TelegramBotService.name);
  private bot: Bot | null = null;
  private pollingActive = false;
  private isStopping = false;

  constructor() {
    const token = process.env.TELEGRAM_BOT_TOKEN;
    if (token) {
      this.bot = new Bot(token);
    } else {
      this.logger.warn(
        'TELEGRAM_BOT_TOKEN is not set. TelegramBotService will operate in inert mode.',
      );
    }
  }

  getBotInstance(): Bot | null {
    return this.bot;
  }

  async onModuleInit(): Promise<void> {
    if (!this.bot) return;

    // Polling is the only way the bot receives /start, so it is on by default.
    if (process.env.TELEGRAM_POLLING !== 'false') {
      this.startPolling();
    }
  }

  startPolling(): void {
    if (!this.bot || this.pollingActive || this.isStopping) return;

    this.logger.log('Starting Telegram bot polling...');
    this.pollingActive = true;

    // Run in background
    this.bot
      .startPolling()
      .catch((err) => {
        this.logger.error('Telegram bot polling encountered an error:', err);
      })
      .finally(() => {
        this.pollingActive = false;
        // The library gives up for good on errors like 409 (another bot was
        // running on this token), and then /start would get no answer.
        if (!this.isStopping) {
          setTimeout(() => this.startPolling(), RESTART_DELAY_MS).unref();
        }
      });
  }

  async onModuleDestroy(): Promise<void> {
    this.isStopping = true;
    if (this.bot && this.pollingActive) {
      this.logger.log('Stopping Telegram bot polling...');
      this.bot.stop();
      this.pollingActive = false;
    }
  }

  async sendMessage(
    chatId: string | number,
    text: string,
    options: SendMessageOptions = { parse_mode: 'HTML' },
  ): Promise<boolean> {
    if (!this.bot) {
      this.logger.warn(
        `Bot not configured. Simulated message to ${chatId}: ${text.slice(0, 50)}...`,
      );
      return false;
    }

    try {
      await this.bot.api.sendMessage({
        chat_id: chatId,
        text,
        parse_mode: options.parse_mode,
      });
      return true;
    } catch (error) {
      this.logger.error(`Failed to send Telegram message to ${chatId}:`, error);
      return false;
    }
  }

  async sendPhoto(
    chatId: string | number,
    photoUrl: string,
    caption?: string,
    options: SendPhotoOptions = { parse_mode: 'HTML' },
  ): Promise<boolean> {
    if (!this.bot) {
      this.logger.warn(
        `Bot not configured. Simulated photo to ${chatId}: ${photoUrl}`,
      );
      return false;
    }

    try {
      await this.bot.api.sendPhoto({
        chat_id: chatId,
        photo: photoUrl,
        caption,
        parse_mode: options.parse_mode,
      });
      return true;
    } catch (error) {
      this.logger.error(`Failed to send Telegram photo to ${chatId}:`, error);
      return false;
    }
  }
}
