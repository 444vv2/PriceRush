import { Test, TestingModule } from '@nestjs/testing';
import { TelegramLinkService, DRIZZLE_DB, hashLinkToken } from './telegram-link.service';

describe('TelegramLinkService', () => {
  let service: TelegramLinkService;
  let mockDb: any;

  beforeEach(async () => {
    process.env.TELEGRAM_BOT_USERNAME = 'TestPriceRushBot';

    mockDb = {
      insert: jest.fn().mockReturnValue({
        values: jest.fn().mockResolvedValue([]),
      }),
      select: jest.fn(),
      update: jest.fn().mockReturnValue({
        set: jest.fn().mockReturnValue({
          where: jest.fn().mockResolvedValue([]),
        }),
      }),
      transaction: jest.fn((run) => run(mockDb)),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        TelegramLinkService,
        {
          provide: DRIZZLE_DB,
          useValue: mockDb,
        },
      ],
    }).compile();

    service = module.get<TelegramLinkService>(TelegramLinkService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('generateLink', () => {
    it('should generate a unique token and return a deep link', async () => {
      const userId = 'user-123';
      const result = await service.generateLink(userId);

      expect(result).toBeDefined();
      expect(result.token).toBeDefined();
      expect(result.token.length).toBe(32); // 16 bytes hex
      expect(result.link).toBe(
        `https://t.me/TestPriceRushBot?start=${result.token}`,
      );
      expect(result.expiresAt.getTime()).toBeGreaterThan(Date.now());

      expect(mockDb.insert).toHaveBeenCalledTimes(1);
    });

    it('stores only the hash of the token, never the token itself', async () => {
      const result = await service.generateLink('user-123');
      const stored = mockDb.insert.mock.results[0].value.values.mock.calls[0][0];

      expect(stored.token).toBe(hashLinkToken(result.token));
      expect(stored.token).not.toBe(result.token);
    });
  });

  describe('handleStartCommand', () => {
    it('should return welcome instructions if no token is provided', async () => {
      const result = await service.handleStartCommand('123456');

      expect(result.success).toBe(false);
      expect(result.message).toContain('Привіт від PriceRush');
      expect(mockDb.select).not.toHaveBeenCalled();
    });

    it('should return error if token is not found in database', async () => {
      mockDb.select.mockReturnValue({
        from: jest.fn().mockReturnValue({
          where: jest.fn().mockReturnValue({
            limit: jest.fn().mockResolvedValue([]),
          }),
        }),
      });

      const result = await service.handleStartCommand('123456', 'non-existent');

      expect(result.success).toBe(false);
      expect(result.message).toContain('недійсний токен');
    });

    it('should return error if token has already been used', async () => {
      mockDb.select.mockReturnValue({
        from: jest.fn().mockReturnValue({
          where: jest.fn().mockReturnValue({
            limit: jest.fn().mockResolvedValue([
              {
                id: 'tok-1',
                userId: 'user-123',
                token: 'used-token',
                expiresAt: new Date(Date.now() + 60000),
                usedAt: new Date(),
              },
            ]),
          }),
        }),
      });

      const result = await service.handleStartCommand('123456', 'used-token');

      expect(result.success).toBe(false);
      expect(result.message).toContain('уже був використаний');
      expect(mockDb.update).not.toHaveBeenCalled();
    });

    it('should return error if token has expired', async () => {
      mockDb.select.mockReturnValue({
        from: jest.fn().mockReturnValue({
          where: jest.fn().mockReturnValue({
            limit: jest.fn().mockResolvedValue([
              {
                id: 'tok-1',
                userId: 'user-123',
                token: 'expired-token',
                expiresAt: new Date(Date.now() - 60000), // in the past
                usedAt: null,
              },
            ]),
          }),
        }),
      });

      const result = await service.handleStartCommand(
        '123456',
        'expired-token',
      );

      expect(result.success).toBe(false);
      expect(result.message).toContain('Термін дії посилання минув');
      expect(mockDb.update).not.toHaveBeenCalled();
    });

    /** A valid token; `claimed` is what marking it as used returns. */
    const mockRedeem = (claimed: object[]) => {
      const set = jest.fn().mockReturnValue({
        where: jest.fn().mockReturnValue({ returning: jest.fn().mockResolvedValue(claimed) }),
      });
      mockDb.update.mockReturnValue({ set });
      mockDb.select.mockReturnValue({
        from: jest.fn().mockReturnValue({
          where: jest.fn().mockReturnValue({
            limit: jest.fn().mockResolvedValue([
              {
                id: 'tok-1',
                userId: 'user-123',
                token: 'valid-token',
                expiresAt: new Date(Date.now() + 600000),
                usedAt: null,
              },
            ]),
          }),
        }),
      });
      return set;
    };

    it('refuses a token that another /start has just redeemed', async () => {
      const updateSetMock = mockRedeem([]);

      const result = await service.handleStartCommand('987654321', 'valid-token');

      expect(result.success).toBe(false);
      expect(result.message).toContain('уже був використаний');
      expect(updateSetMock).not.toHaveBeenCalledWith({ telegramChatId: '987654321' });
    });

    it('should successfully link telegramChatId to user and mark token as used', async () => {
      const updateSetMock = mockRedeem([{ id: 'tok-1' }]);

      const result = await service.handleStartCommand(
        '987654321',
        'valid-token',
      );

      expect(result.success).toBe(true);
      expect(result.userId).toBe('user-123');
      expect(result.message).toContain('успішно підключено');

      // Check users update
      expect(mockDb.update).toHaveBeenCalledTimes(2);
      expect(updateSetMock).toHaveBeenCalledWith({
        telegramChatId: '987654321',
      });
      expect(updateSetMock).toHaveBeenCalledWith({ usedAt: expect.any(Date) });
    });
  });
});
