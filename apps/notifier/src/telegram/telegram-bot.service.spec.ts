const mockStartPolling = jest.fn();
jest.mock('node-telegram-bot-api', () => ({
  Bot: jest.fn(() => ({ startPolling: mockStartPolling, stop: jest.fn() })),
}));

import { TelegramBotService } from './telegram-bot.service';

describe('TelegramBotService polling', () => {
  const realToken = process.env.TELEGRAM_BOT_TOKEN;

  beforeEach(() => {
    process.env.TELEGRAM_BOT_TOKEN = 'test';
    jest.useFakeTimers();
    mockStartPolling.mockReset().mockRejectedValue(new Error('409 Conflict'));
  });

  afterEach(() => {
    jest.useRealTimers();
    if (realToken === undefined) delete process.env.TELEGRAM_BOT_TOKEN;
    else process.env.TELEGRAM_BOT_TOKEN = realToken;
  });

  it('starts again after the library gave up', async () => {
    new TelegramBotService().startPolling();
    await jest.advanceTimersByTimeAsync(30_000);
    expect(mockStartPolling).toHaveBeenCalledTimes(2);
  });

  it('stays stopped once the service shuts down', async () => {
    const service = new TelegramBotService();
    service.startPolling();
    await service.onModuleDestroy();
    await jest.advanceTimersByTimeAsync(60_000);
    expect(mockStartPolling).toHaveBeenCalledTimes(1);
  });
});
