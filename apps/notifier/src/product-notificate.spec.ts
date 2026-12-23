import { Test, TestingModule } from '@nestjs/testing';
import { ProductNotificationService } from './product-notificate';
import { TelegramBotService } from './telegram/telegram-bot.service';
import { NotificationMessageBuilder } from './notifications/notification-message.builder';
import { DRIZZLE_DB } from './telegram/telegram-link.service';

describe('ProductNotificationService', () => {
  let service: ProductNotificationService;
  let mockDb: any;
  let mockBotService: Partial<TelegramBotService>;
  let messageBuilder: NotificationMessageBuilder;

  beforeEach(async () => {
    mockDb = {
      select: jest.fn(),
    };

    mockBotService = {
      sendMessage: jest.fn().mockResolvedValue(true),
      sendPhoto: jest.fn().mockResolvedValue(true),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ProductNotificationService,
        NotificationMessageBuilder,
        {
          provide: DRIZZLE_DB,
          useValue: mockDb,
        },
        {
          provide: TelegramBotService,
          useValue: mockBotService,
        },
      ],
    }).compile();

    service = module.get<ProductNotificationService>(ProductNotificationService);
    messageBuilder = module.get<NotificationMessageBuilder>(
      NotificationMessageBuilder,
    );
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('notifyFavoriteDiscount', () => {
    it('should return 0 recipients if no subscribers have telegramChatId for product', async () => {
      // Mock subscribers query returning empty list
      mockDb.select.mockReturnValue({
        from: jest.fn().mockReturnValue({
          innerJoin: jest.fn().mockReturnValue({
            where: jest.fn().mockResolvedValue([]),
          }),
        }),
      });

      const result = await service.notifyFavoriteDiscount({
        productId: 'prod-123',
        productName: 'Кава Lavazza 250г',
        storeName: 'Сільпо',
        newPrice: '149.00',
        oldPrice: '199.00',
      });

      expect(result.totalRecipients).toBe(0);
      expect(result.successful).toBe(0);
      expect(result.failed).toBe(0);
      expect(mockBotService.sendMessage).not.toHaveBeenCalled();
      expect(mockBotService.sendPhoto).not.toHaveBeenCalled();
    });

    it('should send photo notification if imageUrl is provided', async () => {
      // Mock subscribers query returning 2 users
      mockDb.select.mockReturnValue({
        from: jest.fn().mockReturnValue({
          innerJoin: jest.fn().mockReturnValue({
            where: jest.fn().mockResolvedValue([
              { userId: 'u1', telegramChatId: '11111' },
              { userId: 'u2', telegramChatId: '22222' },
            ]),
          }),
        }),
      });

      const result = await service.notifyFavoriteDiscount({
        productId: 'prod-123',
        productName: 'Шоколад Ritter Sport',
        imageUrl: 'https://example.com/ritter.jpg',
        storeName: 'АТБ',
        newPrice: '49.90',
        oldPrice: '69.90',
      });

      expect(result.totalRecipients).toBe(2);
      expect(result.successful).toBe(2);
      expect(result.failed).toBe(0);
      expect(result.recipientChatIds).toEqual(['11111', '22222']);

      expect(mockBotService.sendPhoto).toHaveBeenCalledTimes(2);
      expect(mockBotService.sendPhoto).toHaveBeenCalledWith(
        '11111',
        'https://example.com/ritter.jpg',
        expect.stringContaining('Шоколад Ritter Sport'),
        { parse_mode: 'HTML' },
      );
      expect(mockBotService.sendMessage).not.toHaveBeenCalled();
    });

    it('should fallback to sendMessage if sendPhoto fails', async () => {
      mockDb.select.mockReturnValue({
        from: jest.fn().mockReturnValue({
          innerJoin: jest.fn().mockReturnValue({
            where: jest.fn().mockResolvedValue([
              { userId: 'u1', telegramChatId: '11111' },
            ]),
          }),
        }),
      });

      // Photo fails, text succeeds
      (mockBotService.sendPhoto as jest.Mock).mockResolvedValue(false);
      (mockBotService.sendMessage as jest.Mock).mockResolvedValue(true);

      const result = await service.notifyFavoriteDiscount({
        productId: 'prod-123',
        productName: 'Сир Бри 125г',
        imageUrl: 'https://broken-link.com/brie.jpg',
        storeName: 'Сільпо',
        newPrice: '55.00',
      });

      expect(result.totalRecipients).toBe(1);
      expect(result.successful).toBe(1);
      expect(mockBotService.sendPhoto).toHaveBeenCalledTimes(1);
      expect(mockBotService.sendMessage).toHaveBeenCalledTimes(1);
      expect(mockBotService.sendMessage).toHaveBeenCalledWith(
        '11111',
        expect.stringContaining('Сир Бри 125г'),
        { parse_mode: 'HTML' },
      );
    });

    it('should query product details and store details from DB if omitted in input', async () => {
      // 1st select: product lookup
      // 2nd select: store lookup
      // 3rd select: favorites subscribers
      let callCount = 0;
      mockDb.select.mockImplementation(() => {
        callCount++;
        if (callCount === 1) {
          // product
          return {
            from: jest.fn().mockReturnValue({
              where: jest.fn().mockReturnValue({
                limit: jest.fn().mockResolvedValue([
                  { canonicalName: 'Банани 1кг', imageUrl: 'https://images.com/banana.jpg' },
                ]),
              }),
            }),
          };
        }
        if (callCount === 2) {
          // store
          return {
            from: jest.fn().mockReturnValue({
              where: jest.fn().mockReturnValue({
                limit: jest.fn().mockResolvedValue([
                  { name: 'Рукавичка на Личаківській', chain: 'rukavychka' },
                ]),
              }),
            }),
          };
        }
        // subscribers
        return {
          from: jest.fn().mockReturnValue({
            innerJoin: jest.fn().mockReturnValue({
              where: jest.fn().mockResolvedValue([
                { userId: 'u3', telegramChatId: '33333' },
              ]),
            }),
          }),
        };
      });

      const result = await service.notifyFavoriteDiscount({
        productId: 'prod-banana',
        storeId: 'store-rukavychka',
        newPrice: '32.90',
        oldPrice: '45.00',
      });

      expect(result.totalRecipients).toBe(1);
      expect(result.successful).toBe(1);
      expect(mockBotService.sendPhoto).toHaveBeenCalledWith(
        '33333',
        'https://images.com/banana.jpg',
        expect.stringContaining('Банани 1кг'),
        { parse_mode: 'HTML' },
      );
      expect(mockBotService.sendPhoto).toHaveBeenCalledWith(
        '33333',
        'https://images.com/banana.jpg',
        expect.stringContaining('Рукавичка на Личаківській'),
        { parse_mode: 'HTML' },
      );
    });
  });

  describe('sendDirectNotification', () => {
    it('should send direct text message when imageUrl is null', async () => {
      const result = await service.sendDirectNotification('12345', {
        productName: 'Чай Greenfield',
        storeName: 'Metro',
        newPrice: '65.00',
      });

      expect(result).toBe(true);
      expect(mockBotService.sendMessage).toHaveBeenCalledWith(
        '12345',
        expect.stringContaining('Чай Greenfield'),
        { parse_mode: 'HTML' },
      );
      expect(mockBotService.sendPhoto).not.toHaveBeenCalled();
    });
  });
});
